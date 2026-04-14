import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { getSession } from "@/lib/session";
import { SiteHeader } from "@/components/site-header";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect(session.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return (
    <main className="pb-20">
      <SiteHeader />
      <section className="section-shell mt-8">
        <div className="mx-auto max-w-xl">
          <AuthCard
            mode="login"
            title="Connexion"
            description="Connectez-vous pour reprendre un brouillon, suivre un dossier ou piloter le panel admin."
          />
          <p className="mt-6 text-center text-sm text-black/60">
            Pas encore de compte ? <Link href="/register" className="font-semibold text-teal">Creer un compte</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
