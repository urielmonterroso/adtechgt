"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { loginAdmin } from "@/app/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;

    setIsLoading(true);
    try {
      const result = await loginAdmin(password);
      if (!result.success) {
        toast.error(result.error ?? "No se pudo iniciar sesión.");
        setIsLoading(false);
        return;
      }

      toast.success("Acceso concedido");
      router.refresh();
    } catch {
      toast.error("Error inesperado al validar la clave.");
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-12">
      <div className="w-full rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-950 text-blue-400">
          <Lock className="h-6 w-6" />
        </div>

        <div className="mt-5 text-center">
          <h1 className="text-xl font-bold tracking-tight text-zinc-950">
            Panel de Administración
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Ingresa la clave maestra de <strong>adtechgt</strong> para gestionar
            productos y órdenes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Contraseña maestra</Label>
            <Input
              id="admin-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-zinc-950 font-semibold text-white hover:bg-blue-600"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verificando...
              </>
            ) : (
              <>
                Entrar al panel
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}