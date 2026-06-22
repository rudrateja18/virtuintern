import { Navbar } from "@/components/Navbar";
import { Card, PageHeader } from "@/components/ui";
import { verifyCertificateAction } from "@/lib/actions";

export default function VerifyLookupPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 py-16">
        <Card>
          <PageHeader
            title="Verify certificate"
            description="Enter a certificate ID to verify its authenticity."
          />
          <form action={verifyCertificateAction} className="mt-6 space-y-4">
            <div>
              <label htmlFor="id" className="block text-sm font-medium text-slate-700">
                Certificate ID
              </label>
              <input
                id="id"
                name="id"
                required
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
                placeholder="e.g. ABCD2345EFGH"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700"
            >
              Verify
            </button>
          </form>
        </Card>
      </main>
    </div>
  );
}
