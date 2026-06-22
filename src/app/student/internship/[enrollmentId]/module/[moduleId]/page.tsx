import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { SubmissionForm } from "@/components/SubmissionForm";
import { Badge, Card, PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { submissionStatusLabel } from "@/lib/utils";

function renderMarkdown(content: string) {
  return content.split("\n").map((line, index) => {
    if (line.startsWith("# ")) {
      return (
        <h1 key={index} className="mb-4 text-2xl font-bold text-slate-900">
          {line.slice(2)}
        </h1>
      );
    }
    if (line.startsWith("## ")) {
      return (
        <h2 key={index} className="mb-3 mt-6 text-xl font-semibold text-slate-900">
          {line.slice(3)}
        </h2>
      );
    }
    if (line.startsWith("- ")) {
      return (
        <li key={index} className="ml-5 list-disc text-slate-700">
          {line.slice(2)}
        </li>
      );
    }
    if (!line.trim()) return <br key={index} />;
    return (
      <p key={index} className="leading-7 text-slate-700">
        {line}
      </p>
    );
  });
}

export default async function ModulePage({
  params,
}: {
  params: Promise<{ enrollmentId: string; moduleId: string }>;
}) {
  const session = await requireSession(["STUDENT"]);
  const { enrollmentId, moduleId } = await params;

  const enrollment = await prisma.enrollment.findFirst({
    where: { id: enrollmentId, userId: session.id },
    include: {
      domain: true,
      progress: true,
      submissions: {
        where: { task: { moduleId } },
        include: { review: { include: { mentor: true } }, task: true },
        orderBy: { submittedAt: "desc" },
      },
    },
  });

  if (!enrollment) notFound();

  const module = await prisma.module.findUnique({
    where: { id: moduleId },
    include: { tasks: { orderBy: { order: "asc" } } },
  });

  if (!module || module.domainId !== enrollment.domainId) notFound();

  const moduleProgress = enrollment.progress.find((p) => p.moduleId === moduleId);
  if (!moduleProgress || moduleProgress.status === "LOCKED") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title={`Module ${module.order}: ${module.title}`}
          description={module.description}
          action={
            <Link
              href={`/student/internship/${enrollmentId}`}
              className="text-sm font-semibold text-indigo-700"
            >
              ← Back to track
            </Link>
          }
        />

        <Card className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900">Learning material</h2>
          <div className="prose-content mt-4">{renderMarkdown(module.content)}</div>
        </Card>

        <div className="space-y-6">
          {module.tasks.map((task) => {
            const submissions = enrollment.submissions.filter((s) => s.taskId === task.id);
            const latest = submissions[0];
            const canSubmit =
              !latest || latest.status === "REVISION_REQUESTED" || latest.status === "FAILED";
            const pending = latest?.status === "PENDING";

            return (
              <Card key={task.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
                  {task.isCapstone ? <Badge variant="warning">Capstone</Badge> : null}
                  {task.isMajorProject && !task.isCapstone ? (
                    <Badge variant="info">Major project</Badge>
                  ) : null}
                  {latest ? (
                    <Badge
                      variant={
                        latest.status === "APPROVED"
                          ? "success"
                          : latest.status === "PENDING"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {submissionStatusLabel(latest.status)}
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-slate-600">{task.description}</p>
                <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
                  <p className="font-medium text-slate-800">Deliverables</p>
                  <p className="mt-1 text-slate-600">{task.deliverables}</p>
                  <p className="mt-3 font-medium text-slate-800">Rubric</p>
                  <p className="mt-1 text-slate-600">{task.rubric}</p>
                </div>

                {latest?.review ? (
                  <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
                    <p className="font-semibold text-emerald-900">
                      Mentor feedback · Score {latest.review.score}/5
                    </p>
                    <p className="mt-2 text-emerald-800">{latest.review.feedback}</p>
                    <p className="mt-2 text-xs text-emerald-700">
                      Reviewed by {latest.review.mentor.name}
                    </p>
                  </div>
                ) : null}

                {canSubmit && !pending ? (
                  <div className="mt-6 border-t border-slate-200 pt-6">
                    <h4 className="mb-4 font-medium text-slate-900">Submit your work</h4>
                    <SubmissionForm enrollmentId={enrollmentId} taskId={task.id} />
                  </div>
                ) : pending ? (
                  <p className="mt-4 text-sm text-amber-700">Awaiting mentor review.</p>
                ) : latest?.status === "APPROVED" ? (
                  <p className="mt-4 text-sm text-emerald-700">Task approved. Great work!</p>
                ) : null}
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
