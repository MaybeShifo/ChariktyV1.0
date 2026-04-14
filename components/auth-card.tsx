"use client";

import { FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type AuthCardProps = {
  mode: "login" | "register";
  title: string;
  description: string;
};

export function AuthCard({ mode, title, description }: AuthCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") || ""),
      city: String(formData.get("city") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || "")
    };

    startTransition(async () => {
      if (mode === "register") {
        const registerResponse = await fetch("/api/auth/register", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!registerResponse.ok) {
          const data = await registerResponse.json();
          setError(data.error || "Impossible de creer le compte.");
          return;
        }
      } else {
        const loginResponse = await fetch("/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: payload.email,
            password: payload.password
          })
        });

        if (!loginResponse.ok) {
          const data = await loginResponse.json();
          setError(data.error || "Email ou mot de passe invalide.");
          return;
        }
      }

      router.push("/commande");
      router.refresh();
    });
  }

  return (
    <div className="card-surface p-6 sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal">
        Espace securise
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold">{title}</h1>
      <p className="mt-4 text-sm leading-7 text-black/70">{description}</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {mode === "register" ? (
          <>
            <TextField name="name" label="Nom complet" />
            <TextField name="city" label="Ville" />
          </>
        ) : null}
        <TextField name="email" label="Email" type="email" />
        <TextField name="password" label="Mot de passe" type="password" />
        {error ? (
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        ) : null}
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isPending
            ? "Traitement..."
            : mode === "register"
              ? "Creer mon compte"
              : "Se connecter"}
        </button>
      </form>
    </div>
  );
}

function TextField({
  name,
  label,
  type = "text"
}: {
  name: string;
  label: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-ink">{label}</span>
      <input
        name={name}
        type={type}
        required
        className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal"
      />
    </label>
  );
}
