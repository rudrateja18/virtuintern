import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader } from "@/components/ui";
import { enrollInDomainAction } from "@/lib/actions";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function DomainDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await requireSession(["STUDENT"]);
  const { slug } = await params;

  const domain = await prisma.domain.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: { tasks: { orderBy: { order: "asc" } } },
      },
    },
  });

  if (!domain) notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_domainId: { userId: session.id, domainId: domain.id } },
  });

  const skills = JSON.parse(domain.skills) as string[];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title={domain.name}
          description={domain.description}
          action={
            <Link href="/student/domains" className="text-sm font-semibold text-indigo-700">
              ← All domains
            </Link>
          }
        />

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {domain.modules.map((module) => (
              <Card key={module.id}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-slate-900">
                    Module {module.order}: {module.title}
                  </h2>
                  <Badge>{module.tasks.length} tasks</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-600">{module.description}</p>
                <ul className="mt-4 space-y-2">
                  {module.tasks.map((task) => (
                    <li key={task.id} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                      {task.title}
                      {task.isCapstone ? (
                        <Badge variant="warning" >
                          {" "}Capstone
                        </Badge>
                      ) : null}
                      {task.isMajorProject && !task.isCapstone ? (
                        <Badge variant="info">
                          {" "}Major project
                        </Badge>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>

          <div>
            <Card className="sticky top-6">
              <h3 className="text-lg font-semibold text-slate-900">Track overview</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="font-medium text-slate-700">Duration</dt>
                  <dd className="text-slate-600">{domain.durationWeeks} weeks</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">Prerequisites</dt>
                  <dd className="text-slate-600">{domain.prerequisites}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">Skills you'll demonstrate</dt>
                  <dd className="mt-2 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="info">
                        {skill}
                      </Badge>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">You receive</dt>
                  <dd className="mt-1 text-slate-600">
                    Internship completion certificate, project certificate(s), and performance report
                  </dd>
                </div>
              </dl>

              {enrollment ? (
                <Link
                  href={`/student/internship/${enrollment.id}`}
                  className="mt-6 block rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Go to internship
                </Link>
              ) : (
                <form action={enrollInDomainAction}>
                  <input type="hidden" name="domainId" value={domain.id} />
                  <button
                    type="submit"
                    className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Enroll in this domain
                  </button>
                </form>
              )}
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
