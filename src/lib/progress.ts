import { prisma } from "@/lib/db";
import { generatePerformanceReport, issueCredentials } from "@/lib/certificates";

export async function initializeEnrollmentProgress(enrollmentId: string, domainId: string) {
  const modules = await prisma.module.findMany({
    where: { domainId },
    orderBy: { order: "asc" },
  });

  await prisma.moduleProgress.createMany({
    data: modules.map((module, index) => ({
      enrollmentId,
      moduleId: module.id,
      status: index === 0 ? "IN_PROGRESS" : "LOCKED",
      unlockedAt: index === 0 ? new Date() : null,
    })),
  });
}

export async function getApprovedTaskIds(enrollmentId: string) {
  const approved = await prisma.submission.findMany({
    where: { enrollmentId, status: "APPROVED" },
    select: { taskId: true },
  });
  return new Set(approved.map((s) => s.taskId));
}

export async function isModuleComplete(enrollmentId: string, moduleId: string) {
  const tasks = await prisma.task.findMany({ where: { moduleId } });
  if (tasks.length === 0) return true;

  const approved = await getApprovedTaskIds(enrollmentId);
  return tasks.every((task) => approved.has(task.id));
}

export async function advanceProgress(enrollmentId: string, moduleId: string) {
  const complete = await isModuleComplete(enrollmentId, moduleId);
  if (!complete) return;

  await prisma.moduleProgress.updateMany({
    where: { enrollmentId, moduleId },
    data: { status: "COMPLETED", completedAt: new Date() },
  });

  const current = await prisma.module.findUnique({
    where: { id: moduleId },
    include: { domain: { include: { modules: { orderBy: { order: "asc" } } } } },
  });
  if (!current) return;

  const nextModule = current.domain.modules.find((m) => m.order === current.order + 1);
  if (nextModule) {
    await prisma.moduleProgress.updateMany({
      where: { enrollmentId, moduleId: nextModule.id, status: "LOCKED" },
      data: { status: "IN_PROGRESS", unlockedAt: new Date() },
    });
  } else {
    await finalizeEnrollment(enrollmentId);
  }
}

export async function finalizeEnrollment(enrollmentId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      domain: { include: { modules: { include: { tasks: true } } } },
      progress: true,
    },
  });
  if (!enrollment || enrollment.status === "COMPLETED") return;

  const allTasks = enrollment.domain.modules.flatMap((m) => m.tasks);
  const approved = await getApprovedTaskIds(enrollmentId);
  const allApproved = allTasks.every((t) => approved.has(t.id));
  if (!allApproved) return;

  await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: { status: "COMPLETED", completedAt: new Date() },
  });

  await issueCredentials(enrollmentId);
  await generatePerformanceReport(enrollmentId);
}

export async function getEnrollmentCompletionPercent(enrollmentId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { domain: { include: { modules: { include: { tasks: true } } } } },
  });
  if (!enrollment) return 0;

  const tasks = enrollment.domain.modules.flatMap((m) => m.tasks);
  if (tasks.length === 0) return 0;

  const approved = await getApprovedTaskIds(enrollmentId);
  return Math.round((approved.size / tasks.length) * 100);
}
