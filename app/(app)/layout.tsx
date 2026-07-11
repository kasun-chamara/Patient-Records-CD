import { requireSession } from "@/lib/auth/getSession";
import { getSession } from "@/lib/auth/getSession";
import Link from "next/link";
import { IconStethoscope, IconUsers, IconLogout } from "@tabler/icons-react";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSession();
  const session = await getSession();

  return (
    <>
      {/* Top navigation bar */}
      <header className="border-b border-sage-200 bg-panel">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-[8px] px-3 py-1.5 text-[13px] text-ink/60 transition-colors hover:bg-sage-50 hover:text-ink"
            >
              <IconStethoscope size={17} />
              Patients
            </Link>
            {session?.role === "super_admin" && (
              <Link
                href="/users"
                className="flex items-center gap-2 rounded-[8px] px-3 py-1.5 text-[13px] text-ink/60 transition-colors hover:bg-sage-50 hover:text-ink"
              >
                <IconUsers size={17} />
                Accounts
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <span className="text-[12px] text-ink/40">{session?.username}</span>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[12px] text-ink/50 transition-colors hover:bg-flag-50 hover:text-flag-600"
              >
                <IconLogout size={14} />
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
