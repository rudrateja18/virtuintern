import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader } from "@/components/ui";
import { reviewSubmissionAction } from "@/lib/actions";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ submissionId: string }>;
}) {
  await requireSession(["MENTOR", "ADMIN"]);
  const { submissionId } = await params;

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      task: { include: { module: { include: { domain: true } } } },
      enrollment: { include: { user: true } },
      review: true,
    },
  });

  if (!submission || submission.review) notFound();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <PageHeader
          title="Review submission"
          description={`${submission.task.module.domain.name} · ${submission.task.title}`}
          action={
            <Link href="/mentor" className="text-sm font-semibold text-indigo-700">
              ← Back to queue
            </Link>
          }
        />

        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">Student submission</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-slate-700">Student</dt>
              <dd className="text-slate-600">{submission.enrollment.user.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Submitted</dt>
              <dd className="text-slate-600">
                {formatDate(submission.submittedAt)} · Attempt {submission.attempt}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Notes</dt>
              <dd className="whitespace-pre-line text-slate-600">{submission.notes}</dd>
            </div>
            {submission.githubUrl ? (
              <div>
                <dt className="font-medium text-slate-700">GitHub</dt>
                <dd>
                  <a href={submission.githubUrl} className="text-indigo-700 hover:underline" target="_blank" rel="noreferrer">
                    {submission.githubUrl}
                  </a>
                </dd>
              </div>
            ) : null}
            {submission.liveUrl ? (
              <div>
                <dt className="font-medium text-slate-700">Live demo</dt>
                <dd>
                  <a href={submission.liveUrl} className="text-indigo-700 hover:underline" target="_blank" rel="noreferrer">
                    {submission.liveUrl}
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-slate-900">Rubric</h2>
          <p className="mt-2 text-sm text-slate-600">{submission.task.rubric}</p>
          <p className="mt-2 text-sm text-slate-500">
            Score below 3/5 will request revision. Score 3+ approves the submission.
          </p>

          <form action={reviewSubmissionAction} className="mt-6 space-y-4">
            <input type="hidden" name="submissionId" value={submission.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { name: "technical", label: "Technical correctness" },
                { name: "communication", label: "Communication / docs" },
                { name: "bestPractices", label: "Best practices" },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-slate-700">{field.label}</label>
                  <select
                    name={field.name}
                    required
                    defaultValue="4"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n}/5
                      </option>
                    ))}
                  </select>
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-slate-700">Overall score</label>
                <select
                  name="score"
                  required
                  defaultValue="4"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}/5
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Feedback</label>
              <textarea
                name="feedback"
                required
                minLength={10}
                rows={5}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="Specific, actionable feedback for the student."
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Submit review
            </button>
          </form>
        </Card>
      </main>
    </div>
  );
}
