import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader, ProgressBar } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEnrollmentCompletionPercent } from "@/lib/progress";
import { progressStatusLabel, submissionStatusLabel } from "@/lib/utils";

export default async function InternshipPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const session = await requireSession(["STUDENT"]);
  const { enrollmentId } = await params;

  const enrollment = await prisma.enrollment.findFirst({
    where: { id: enrollmentId, userId: session.id },
    include: {
      domain: {
        include: {
          modules: {
            orderBy: { order: "asc" },
            include: { tasks: { orderBy: { order: "asc" } } },
          },
        },
      },
      progress: true,
      submissions: {
        include: { review: true, task: true },
        orderBy: { submittedAt: "desc" },
      },
      certificates: true,
      performanceReport: true,
    },
  });

  if (!enrollment) notFound();

  const completion = await getEnrollmentCompletionPercent(enrollment.id);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title={enrollment.domain.name}
          description="Complete modules in order. Tasks unlock as mentors approve your submissions."
          action={
            <div className="flex gap-2">
              <Link href="/student" className="text-sm font-semibold text-indigo-700">
                ← Dashboard
              </Link>
              {(enrollment.certificates.length > 0 || enrollment.performanceReport) && (
                <Link
                  href={`/student/internship/${enrollment.id}/credentials`}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800"
                >
                  Credentials
                </Link>
              )}
            </div>
          }
        />

        <Card className="mb-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <Badge variant={enrollment.status === "COMPLETED" ? "success" : "info"}>
                  {enrollment.status === "COMPLETED" ? "Completed" : "In progress"}
                </Badge>
                <span className="text-sm text-slate-600">{completion}% complete</span>
              </div>
              <ProgressBar value={completion} />
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          {enrollment.domain.modules.map((module) => {
            const moduleProgress = enrollment.progress.find((p) => p.moduleId === module.id);
            const status = moduleProgress?.status ?? "LOCKED";

            return (
              <Card key={module.id} className={status === "LOCKED" ? "opacity-70" : ""}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-semibold text-slate-900">
                        Module {module.order}: {module.title}
                      </h2>
                      <Badge
                        variant={
                          status === "COMPLETED"
                            ? "success"
                            : status === "IN_PROGRESS"
                              ? "info"
                              : "default"
                        }
                      >
                        {progressStatusLabel(status)}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{module.description}</p>
                  </div>
                  {status !== "LOCKED" ? (
                    <Link
                      href={`/student/internship/${enrollment.id}/module/${module.id}`}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Open module
                    </Link>
                  ) : null}
                </div>

                <ul className="mt-4 space-y-2">
                  {module.tasks.map((task) => {
                    const latest = enrollment.submissions.find((s) => s.taskId === task.id);
                    return (
                      <li
                        key={task.id}
                        className="flex flex-col gap-1 rounded-lg bg-slate-50 px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span className="font-medium text-slate-800">{task.title}</span>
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
                        ) : (
                          <Badge>Not submitted</Badge>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
