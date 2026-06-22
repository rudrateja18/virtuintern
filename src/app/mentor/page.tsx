import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function MentorDashboardPage() {
  await requireSession(["MENTOR", "ADMIN"]);

  const pending = await prisma.submission.findMany({
    where: { status: "PENDING" },
    include: {
      task: { include: { module: { include: { domain: true } } } },
      enrollment: { include: { user: true, domain: true } },
    },
    orderBy: { submittedAt: "asc" },
  });

  const recent = await prisma.submission.findMany({
    where: { status: { not: "PENDING" } },
    include: {
      task: true,
      enrollment: { include: { user: true, domain: true } },
      review: true,
    },
    orderBy: { submittedAt: "desc" },
    take: 10,
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title="Mentor review queue"
          description="Review student submissions with rubric scores and actionable feedback."
        />

        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold text-slate-900">
            Pending reviews ({pending.length})
          </h2>
          {pending.length === 0 ? (
            <Card>
              <p className="text-slate-600">No submissions waiting for review.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {pending.map((submission) => (
                <Card key={submission.id}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-slate-500">
                        {submission.enrollment.domain.name} · {submission.task.module.title}
                      </p>
                      <h3 className="text-lg font-semibold text-slate-900">{submission.task.title}</h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Student: {submission.enrollment.user.name} · Attempt {submission.attempt} ·{" "}
                        {formatDate(submission.submittedAt)}
                      </p>
                    </div>
                    <Link
                      href={`/mentor/review/${submission.id}`}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      Review
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold text-slate-900">Recently reviewed</h2>
          <div className="space-y-3">
            {recent.map((submission) => (
              <div
                key={submission.id}
                className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-slate-900">{submission.task.title}</p>
                  <p className="text-sm text-slate-600">
                    {submission.enrollment.user.name} · {submission.enrollment.domain.name}
                  </p>
                </div>
                <Badge variant={submission.status === "APPROVED" ? "success" : "warning"}>
                  {submission.status === "APPROVED" ? "Approved" : "Revision requested"}
                </Badge>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
