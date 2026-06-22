import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutFormAction } from "@/lib/actions";

export async function Navbar() {
  const session = await getSession();

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold text-indigo-700">
          VirtuIntern
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium text-slate-700">
          <Link href="/#domains" className="hover:text-indigo-700">
            Domains
          </Link>
          <Link href="/verify" className="hover:text-indigo-700">
            Verify Certificate
          </Link>
          {session ? (
            <>
              <Link href="/dashboard" className="hover:text-indigo-700">
                Dashboard
              </Link>
              <span className="text-slate-500">{session.name}</span>
              <form action={logoutFormAction}>
                <button type="submit" className="rounded-lg bg-slate-100 px-3 py-1.5 hover:bg-slate-200">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-indigo-700">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
