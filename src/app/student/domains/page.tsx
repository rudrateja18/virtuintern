import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Badge, Card, PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function DomainsPage() {
  await requireSession(["STUDENT"]);
  const domains = await prisma.domain.findMany({
    include: { modules: { include: { tasks: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <PageHeader
          title="Internship domains"
          description="Pick a domain to start a mentor-reviewed virtual internship."
          action={
            <Link href="/student" className="text-sm font-semibold text-indigo-700">
              ← Back to dashboard
            </Link>
          }
        />
        <div className="grid gap-6 md:grid-cols-2">
          {domains.map((domain) => {
            const skills = JSON.parse(domain.skills) as string[];
            const taskCount = domain.modules.reduce((sum, m) => sum + m.tasks.length, 0);
            return (
              <Card key={domain.id}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">{domain.name}</h2>
                  <Badge>{domain.durationWeeks} weeks</Badge>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-600">{domain.description}</p>
                <p className="mt-3 text-sm text-slate-500">
                  {domain.modules.length} modules · {taskCount} tasks
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">Prerequisites:</span>{" "}
                  {domain.prerequisites}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <Badge key={skill} variant="info">
                      {skill}
                    </Badge>
                  ))}
                </div>
                <Link
                  href={`/student/domains/${domain.slug}`}
                  className="mt-6 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  View details
                </Link>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
