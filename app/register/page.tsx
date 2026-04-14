import Link from "next/link";
import { AuthCard } from "@/components/auth-card";
import { getSession } from "@/lib/session";
import { SiteHeader } from "@/components/site-header";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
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
            mode="register"
            title="Creer un compte"
            description="Le compte permet de sauvegarder le dossier, proteger les pieces et retrouver le suivi client."
          />
          <p className="mt-6 text-center text-sm text-black/60">
            Deja inscrit ? <Link href="/login" className="font-semibold text-teal">Se connecter</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
