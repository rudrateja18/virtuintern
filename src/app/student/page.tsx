import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader, ProgressBar } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEnrollmentCompletionPercent } from "@/lib/progress";

export default async function StudentDashboardPage() {
  const session = await requireSession(["STUDENT"]);
  const [enrollments, domains] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: session.id },
      include: { domain: true, certificates: true, performanceReport: true },
      orderBy: { startedAt: "desc" },
    }),
    prisma.domain.findMany({ orderBy: { name: "asc" } }),
  ]);

  const enrollmentsWithProgress = await Promise.all(
    enrollments.map(async (enrollment) => ({
      ...enrollment,
      progress: await getEnrollmentCompletionPercent(enrollment.id),
    })),
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title={`Welcome, ${session.name}`}
          description="Manage your virtual internships, continue learning, and access your credentials."
        />

        <section className="mb-12">
          <h2 className="mb-4 text-xl font-semibold text-slate-900">My internships</h2>
          {enrollmentsWithProgress.length === 0 ? (
            <Card>
              <p className="text-slate-600">You have not enrolled in a domain yet.</p>
              <Link href="/student/domains" className="mt-4 inline-block font-semibold text-indigo-700">
                Browse domains →
              </Link>
            </Card>
          ) : (
            <div className="grid gap-4">
              {enrollmentsWithProgress.map((enrollment) => (
                <Card key={enrollment.id}>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-slate-900">{enrollment.domain.name}</h3>
                        <Badge variant={enrollment.status === "COMPLETED" ? "success" : "info"}>
                          {enrollment.status === "COMPLETED" ? "Completed" : "Active"}
                        </Badge>
                      </div>
                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-sm text-slate-600">
                          <span>Progress</span>
                          <span>{enrollment.progress}%</span>
                        </div>
                        <ProgressBar value={enrollment.progress} />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`/student/internship/${enrollment.id}`}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        Continue
                      </Link>
                      {(enrollment.certificates.length > 0 || enrollment.performanceReport) && (
                        <Link
                          href={`/student/internship/${enrollment.id}/credentials`}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          Credentials
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900">Available domains</h2>
            <Link href="/student/domains" className="text-sm font-semibold text-indigo-700">
              View all
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {domains.slice(0, 4).map((domain) => (
              <Card key={domain.id}>
                <h3 className="font-semibold text-slate-900">{domain.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-slate-600">{domain.description}</p>
                <Link
                  href={`/student/domains/${domain.slug}`}
                  className="mt-4 inline-block text-sm font-semibold text-indigo-700"
                >
                  Explore track →
                </Link>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
