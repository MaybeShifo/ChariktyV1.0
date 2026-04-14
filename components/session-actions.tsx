"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { SessionUser } from "@/lib/session";

export function SessionActions({ session }: { session: SessionUser | null }) {
  const router = useRouter();

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
      >
        Se connecter
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold">{session.name}</p>
        <p className="text-xs uppercase tracking-[0.2em] text-black/45">
          {session.role}
        </p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          router.push("/");
          router.refresh();
        }}
        className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white"
      >
        Deconnexion
      </button>
    </div>
  );
}
