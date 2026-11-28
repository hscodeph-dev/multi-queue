import { LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { signOutAction } from "@/app/actions/auth";
import { roleLabel, type Session } from "@/lib/auth";
import { btnGhost, container } from "@/lib/ui";

export function AppShell({ session, children }: { session: Session; children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90">
        <div className={`${container} flex h-16 items-center justify-between gap-3`}>
          <Logo />
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium">{session.fullName}</p>
              <p className="text-slate-500 dark:text-slate-400">{[...new Set(session.roles)].map((r) => roleLabel[r]).join(", ")}</p>
            </div>
            <form action={signOutAction}><button className={`${btnGhost} !py-2 text-sm`}><LogOut size={16} aria-hidden />Sign out</button></form>
          </div>
        </div>
      </header>
      <main className={`${container} py-10`}>{children}</main>
    </>
  );
}
