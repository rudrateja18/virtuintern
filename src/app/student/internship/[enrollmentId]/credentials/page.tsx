import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function CredentialsPage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const session = await requireSession(["STUDENT"]);
  const { enrollmentId } = await params;

  const enrollment = await prisma.enrollment.findFirst({
    where: { id: enrollmentId, userId: session.id },
    include: {
      domain: true,
      user: true,
      certificates: { orderBy: { issuedAt: "asc" } },
      performanceReport: true,
    },
  });

  if (!enrollment) notFound();

  const skills = enrollment.performanceReport
    ? (JSON.parse(enrollment.performanceReport.skills) as string[])
    : (JSON.parse(enrollment.domain.skills) as string[]);

  const rubricSummary = enrollment.performanceReport
    ? (JSON.parse(enrollment.performanceReport.rubricSummary) as Array<{
        task: string;
        module: string;
        score: number;
        rubric: Record<string, number>;
      }>)
    : [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title="Your credentials"
          description={`${enrollment.domain.name} · ${enrollment.user.name}`}
          action={
            <Link
              href={`/student/internship/${enrollmentId}`}
              className="text-sm font-semibold text-indigo-700"
            >
              ← Back to internship
            </Link>
          }
        />

        {enrollment.status !== "COMPLETED" ? (
          <Card className="mb-8 border-amber-200 bg-amber-50">
            <p className="text-amber-900">
              Complete all modules and receive mentor approval on every task to unlock your full
              credential package.
            </p>
          </Card>
        ) : null}

        <section className="mb-10">
          <h2 className="mb-4 text-xl font-semibold text-slate-900">Certificates</h2>
          {enrollment.certificates.length === 0 ? (
            <Card>
              <p className="text-slate-600">No certificates issued yet.</p>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {enrollment.certificates.map((cert) => (
                <Card key={cert.id} className="border-indigo-100 bg-gradient-to-br from-white to-indigo-50">
                  <Badge variant={cert.type === "INTERNSHIP_COMPLETION" ? "success" : "info"}>
                    {cert.type === "INTERNSHIP_COMPLETION" ? "Internship completion" : "Project certificate"}
                  </Badge>
                  <h3 className="mt-3 text-lg font-semibold text-slate-900">{cert.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">Issued {formatDate(cert.issuedAt)}</p>
                  <p className="mt-3 font-mono text-sm text-indigo-700">ID: {cert.certId}</p>
                  <Link
                    href={`/verify/${cert.certId}`}
                    className="mt-4 inline-block text-sm font-semibold text-indigo-700"
                  >
                    Public verification link →
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold text-slate-900">Performance report</h2>
          {enrollment.performanceReport ? (
            <Card>
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-lg font-semibold text-slate-900">Overall grade</h3>
                <Badge variant="success">{enrollment.performanceReport.overallGrade}</Badge>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="font-medium text-slate-800">Skills demonstrated</h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="info">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-slate-800">Engagement</h4>
                  <p className="mt-2 text-sm text-slate-600">
                    {enrollment.performanceReport.engagementNotes}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-medium text-slate-800">Projects summary</h4>
                <div className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {enrollment.performanceReport.projectsSummary}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-medium text-slate-800">Mentor recommendation</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {enrollment.performanceReport.mentorRecommendation}
                </p>
              </div>

              {rubricSummary.length > 0 ? (
                <div className="mt-6 overflow-x-auto">
                  <h4 className="font-medium text-slate-800">Rubric scores by task</h4>
                  <table className="mt-3 w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-600">
                        <th className="py-2 pr-4">Task</th>
                        <th className="py-2 pr-4">Module</th>
                        <th className="py-2">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rubricSummary.map((row) => (
                        <tr key={row.task} className="border-b border-slate-100">
                          <td className="py-2 pr-4 text-slate-800">{row.task}</td>
                          <td className="py-2 pr-4 text-slate-600">{row.module}</td>
                          <td className="py-2 text-slate-800">{row.score}/5</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </Card>
          ) : (
            <Card>
              <p className="text-slate-600">
                Your performance report will be generated when you complete the internship.
              </p>
            </Card>
          )}
        </section>
      </main>
    </div>
  );
}
