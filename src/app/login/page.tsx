"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/AuthCard";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth/AuthContext";
import { establishmentsApi } from "@/lib/api/establishments";
import { ApiError } from "@/lib/api/client";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      const redirect = searchParams.get("redirect");
      try {
        await establishmentsApi.getMine();
        router.push(redirect && redirect !== "/login" ? redirect : "/app");
      } catch {
        router.push("/onboarding");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível entrar. Verifique seus dados.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Entrar na sua conta"
      subtitle="Acesse o painel do seu estabelecimento."
      footer={
        <p className="text-caption">
          Não tem uma conta?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Criar conta grátis
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <div>
          <Input label="Senha" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <Link href="/forgot-password" className="text-caption mt-1.5 block text-right font-medium text-primary hover:underline">
            Esqueci minha senha
          </Link>
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" loading={loading}>
          Entrar
        </Button>
      </form>
    </AuthCard>
  );
}
