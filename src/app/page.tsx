import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Badge, Card } from "@/components/ui";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const domains = await prisma.domain.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white">
      <Navbar />
      <main>
        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="max-w-3xl">
            <Badge variant="info">Genuine virtual internships</Badge>
            <h1 className="mt-4 text-5xl font-bold tracking-tight text-slate-900">
              Learn by doing. Get verified credentials that employers trust.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              VirtuIntern is a structured internship platform where students enroll in a domain,
              complete real projects, receive mentor-reviewed feedback, and earn completion
              certificates, project certificates, and a performance report.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                Start as student
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Mentor login
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                title: "Structured learning paths",
                body: "Domain tracks with modules, lessons, and progressive task unlocks.",
              },
              {
                title: "Human mentor review",
                body: "Every submission is reviewed with rubric scores and actionable feedback.",
              },
              {
                title: "Verifiable credentials",
                body: "Internship certificate, project certificates, and performance reports.",
              },
            ].map((item) => (
              <Card key={item.title}>
                <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section id="domains" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold text-slate-900">Internship domains</h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Choose a track aligned with your career goals. Each domain includes learning material,
            assignments, capstone projects, and mentor verification.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {domains.map((domain) => {
              const skills = JSON.parse(domain.skills) as string[];
              return (
                <Card key={domain.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900">{domain.name}</h3>
                      <p className="mt-2 text-sm text-slate-600">{domain.description}</p>
                    </div>
                    <Badge>{domain.durationWeeks} weeks</Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="info">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  <Link
                    href={`/student/domains/${domain.slug}`}
                    className="mt-6 inline-block text-sm font-semibold text-indigo-700 hover:text-indigo-800"
                  >
                    View track →
                  </Link>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="border-t border-slate-200 bg-slate-50 py-16">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-bold text-slate-900">How it works</h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-4">
              {[
                "Enroll in a domain track",
                "Study modules and complete tasks",
                "Submit work for mentor review",
                "Earn certificates and performance report",
              ].map((step, index) => (
                <div key={step} className="rounded-2xl bg-white p-5 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                    {index + 1}
                  </div>
                  <p className="mt-4 font-medium text-slate-800">{step}</p>
                </div>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </div>
  );
}
