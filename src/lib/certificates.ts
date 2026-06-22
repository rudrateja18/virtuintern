import { customAlphabet } from "nanoid";
import { prisma } from "@/lib/db";

const certId = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 12);

export async function issueCredentials(enrollmentId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      domain: true,
      submissions: {
        where: { status: "APPROVED" },
        include: { task: true },
      },
      certificates: true,
    },
  });
  if (!enrollment) return;

  const existingTypes = new Set(enrollment.certificates.map((c) => c.type + c.title));

  if (!existingTypes.has(`INTERNSHIP_COMPLETION${enrollment.domain.name} Internship`)) {
    await prisma.certificate.create({
      data: {
        certId: certId(),
        enrollmentId,
        type: "INTERNSHIP_COMPLETION",
        title: `${enrollment.domain.name} Internship`,
      },
    });
  }

  const majorProjects = enrollment.submissions.filter((s) => s.task.isMajorProject || s.task.isCapstone);
  for (const submission of majorProjects) {
    const key = `PROJECT${submission.task.title}`;
    if (!existingTypes.has(key)) {
      await prisma.certificate.create({
        data: {
          certId: certId(),
          enrollmentId,
          type: "PROJECT",
          title: submission.task.title,
        },
      });
    }
  }
}

export async function generatePerformanceReport(enrollmentId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      domain: true,
      user: true,
      submissions: {
        include: {
          task: { include: { module: true } },
          review: { include: { mentor: true } },
        },
      },
    },
  });
  if (!enrollment) return;

  const reviewed = enrollment.submissions.filter((s) => s.review);
  const avgScore =
    reviewed.length > 0
      ? reviewed.reduce((sum, s) => sum + (s.review?.score ?? 0), 0) / reviewed.length
      : 0;

  const grade =
    avgScore >= 4.5 ? "A" : avgScore >= 4 ? "A-" : avgScore >= 3.5 ? "B+" : avgScore >= 3 ? "B" : "B-";

  const skills = JSON.parse(enrollment.domain.skills) as string[];

  const rubricSummary = reviewed.map((s) => ({
    task: s.task.title,
    module: s.task.module.title,
    score: s.review?.score,
    rubric: s.review ? JSON.parse(s.review.rubricScores) : {},
  }));

  const projectsSummary = reviewed
    .filter((s) => s.task.isMajorProject || s.task.isCapstone)
    .map(
      (s) =>
        `**${s.task.title}** — Score ${s.review?.score}/5. ${s.review?.feedback.slice(0, 200)}${(s.review?.feedback.length ?? 0) > 200 ? "..." : ""}`,
    )
    .join("\n\n");

  const lastMentor = reviewed.at(-1)?.review?.mentor;
  const mentorRecommendation = lastMentor
    ? `${enrollment.user.name} completed the ${enrollment.domain.name} virtual internship with consistent effort. Mentor ${lastMentor.name} recommends this candidate for entry-level roles in this domain.`
    : `${enrollment.user.name} completed all required work for the ${enrollment.domain.name} track.`;

  const onTime = enrollment.submissions.filter((s) => s.attempt === 1).length;
  const engagementNotes = `Completed ${reviewed.length} reviewed submissions. ${onTime} submitted on first attempt. Average mentor score: ${avgScore.toFixed(1)}/5.`;

  await prisma.performanceReport.upsert({
    where: { enrollmentId },
    create: {
      enrollmentId,
      overallGrade: grade,
      skills: JSON.stringify(skills),
      projectsSummary: projectsSummary || "Completed all module tasks with mentor approval.",
      mentorRecommendation,
      engagementNotes,
      rubricSummary: JSON.stringify(rubricSummary),
    },
    update: {
      overallGrade: grade,
      skills: JSON.stringify(skills),
      projectsSummary: projectsSummary || "Completed all module tasks with mentor approval.",
      mentorRecommendation,
      engagementNotes,
      rubricSummary: JSON.stringify(rubricSummary),
      generatedAt: new Date(),
    },
  });
}
