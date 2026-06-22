import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Badge, Card } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export default async function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ certId: string }>;
}) {
  const { certId } = await params;

  const certificate = await prisma.certificate.findUnique({
    where: { certId: certId.toUpperCase() },
    include: {
      enrollment: {
        include: { user: true, domain: true },
      },
    },
  });

  if (!certificate) notFound();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-16">
        <Card className="border-emerald-200 bg-gradient-to-br from-white to-emerald-50">
          <Badge variant="success">Verified credential</Badge>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">{certificate.title}</h1>
          <p className="mt-2 text-slate-600">
            This certificate was issued by VirtuIntern and is valid.
          </p>

          <dl className="mt-6 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-slate-700">Recipient</dt>
              <dd className="text-slate-900">{certificate.enrollment.user.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Domain</dt>
              <dd className="text-slate-900">{certificate.enrollment.domain.name}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Certificate type</dt>
              <dd className="text-slate-900">
                {certificate.type === "INTERNSHIP_COMPLETION"
                  ? "Internship completion"
                  : "Project certificate"}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Issued on</dt>
              <dd className="text-slate-900">{formatDate(certificate.issuedAt)}</dd>
            </div>
            <div>
              <dt className="font-medium text-slate-700">Certificate ID</dt>
              <dd className="font-mono text-indigo-700">{certificate.certId}</dd>
            </div>
          </dl>

          <Link href="/verify" className="mt-6 inline-block text-sm font-semibold text-indigo-700">
            Verify another certificate
          </Link>
        </Card>
      </main>
    </div>
  );
}
