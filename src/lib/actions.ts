"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import {
  createSession,
  destroySession,
  getSession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { advanceProgress, initializeEnrollmentProgress } from "@/lib/progress";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["STUDENT", "MENTOR"]).default("STUDENT"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const submissionSchema = z.object({
  enrollmentId: z.string(),
  taskId: z.string(),
  notes: z.string().min(10),
  githubUrl: z.string().url().optional().or(z.literal("")),
  liveUrl: z.string().url().optional().or(z.literal("")),
});

const reviewSchema = z.object({
  submissionId: z.string(),
  score: z.coerce.number().min(1).max(5),
  feedback: z.string().min(10),
  technical: z.coerce.number().min(1).max(5),
  communication: z.coerce.number().min(1).max(5),
  bestPractices: z.coerce.number().min(1).max(5),
});

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role") || "STUDENT",
  });

  if (!parsed.success) {
    redirect("/register?error=invalid");
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    redirect("/register?error=exists");
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: await hashPassword(parsed.data.password),
      role: parsed.data.role,
    },
  });

  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  redirect("/dashboard");
}

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    redirect("/login?error=invalid");
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await verifyPassword(parsed.data.password, user.password))) {
    redirect("/login?error=invalid");
  }

  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function enrollInDomainAction(formData: FormData) {
  const domainId = formData.get("domainId");
  if (typeof domainId !== "string" || !domainId) {
    redirect("/student/domains?error=invalid");
  }
  await enrollAction(domainId);
}

export async function enrollAction(domainId: string) {
  const session = await getSession();
  if (!session || session.role !== "STUDENT") {
    redirect("/login");
  }

  const existing = await prisma.enrollment.findUnique({
    where: { userId_domainId: { userId: session.id, domainId } },
  });
  if (existing) {
    redirect(`/student/internship/${existing.id}`);
  }

  const enrollment = await prisma.enrollment.create({
    data: { userId: session.id, domainId },
  });

  await initializeEnrollmentProgress(enrollment.id, domainId);
  revalidatePath("/student");
  redirect(`/student/internship/${enrollment.id}`);
}

export async function submitTaskAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "STUDENT") {
    redirect("/login");
  }

  const parsed = submissionSchema.safeParse({
    enrollmentId: formData.get("enrollmentId"),
    taskId: formData.get("taskId"),
    notes: formData.get("notes"),
    githubUrl: formData.get("githubUrl") || "",
    liveUrl: formData.get("liveUrl") || "",
  });

  if (!parsed.success) {
    return { error: "Please fill in all required fields." };
  }

  const enrollment = await prisma.enrollment.findFirst({
    where: { id: parsed.data.enrollmentId, userId: session.id },
    include: { progress: true },
  });
  if (!enrollment) {
    return { error: "Enrollment not found." };
  }

  const task = await prisma.task.findUnique({
    where: { id: parsed.data.taskId },
    include: { module: true },
  });
  if (!task) {
    return { error: "Task not found." };
  }

  const moduleProgress = enrollment.progress.find((p) => p.moduleId === task.moduleId);
  if (!moduleProgress || moduleProgress.status === "LOCKED") {
    return { error: "This module is locked." };
  }

  const latest = await prisma.submission.findFirst({
    where: { enrollmentId: enrollment.id, taskId: task.id },
    orderBy: { submittedAt: "desc" },
  });

  if (latest && latest.status === "PENDING") {
    return { error: "You already have a pending submission for this task." };
  }

  const attempt = latest ? latest.attempt + 1 : 1;

  await prisma.submission.create({
    data: {
      enrollmentId: enrollment.id,
      taskId: task.id,
      notes: parsed.data.notes,
      githubUrl: parsed.data.githubUrl || null,
      liveUrl: parsed.data.liveUrl || null,
      attempt,
      status: "PENDING",
    },
  });

  revalidatePath(`/student/internship/${enrollment.id}`);
  return { success: true };
}

export async function reviewSubmissionAction(formData: FormData) {
  const session = await getSession();
  if (!session || (session.role !== "MENTOR" && session.role !== "ADMIN")) {
    redirect("/login");
  }

  const parsed = reviewSchema.safeParse({
    submissionId: formData.get("submissionId"),
    score: formData.get("score"),
    feedback: formData.get("feedback"),
    technical: formData.get("technical"),
    communication: formData.get("communication"),
    bestPractices: formData.get("bestPractices"),
  });

  if (!parsed.success) {
    redirect("/mentor?error=invalid-review");
  }

  const submission = await prisma.submission.findUnique({
    where: { id: parsed.data.submissionId },
    include: {
      task: { include: { module: true } },
      enrollment: { include: { domain: true } },
      review: true,
    },
  });

  if (!submission || submission.review) {
    redirect("/mentor?error=unavailable");
  }

  const rubricScores = JSON.stringify({
    technical: parsed.data.technical,
    communication: parsed.data.communication,
    bestPractices: parsed.data.bestPractices,
  });

  const status = parsed.data.score >= 3 ? "APPROVED" : "REVISION_REQUESTED";

  await prisma.review.create({
    data: {
      submissionId: submission.id,
      mentorId: session.id,
      score: parsed.data.score,
      feedback: parsed.data.feedback,
      rubricScores,
    },
  });

  await prisma.submission.update({
    where: { id: submission.id },
    data: { status },
  });

  if (status === "APPROVED") {
    await advanceProgress(submission.enrollmentId, submission.task.moduleId);
  }

  revalidatePath("/mentor");
  revalidatePath(`/student/internship/${submission.enrollmentId}`);
  redirect("/mentor");
}

export async function logoutFormAction() {
  await logoutAction();
}

export async function verifyCertificateAction(formData: FormData) {
  const id = formData.get("id");
  if (typeof id !== "string" || !id.trim()) {
    redirect("/verify");
  }
  redirect(`/verify/${id.trim().toUpperCase()}`);
}
