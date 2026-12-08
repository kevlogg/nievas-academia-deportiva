"use client";

import React, { useEffect, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  KeyRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlError = searchParams.get("error");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    urlError === "expired"
      ? "El enlace de recuperación expiró o ya fue utilizado. Solicitá uno nuevo desde el login."
      : null
  );
  const [success, setSuccess] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setHasSession(Boolean(data.user));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session?.user) {
        setHasSession(true);
        setError(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden. Por favor verificalas.");
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(
          updateError.message ||
            "No pudimos actualizar la contraseña. Solicitá un nuevo enlace de recuperación."
        );
        return;
      }

      await supabase.auth.signOut();
      setSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    });
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-md">
        <div className="bg-[#0F3E86] text-white border-2 border-[#1E57A8] rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-950/50 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1.5 bg-gradient-to-r from-cyan-400 via-amber-400 to-cyan-400 rounded-b-full shadow-lg shadow-amber-400/30" />

          <div className="text-center mb-6">
            <div className="relative w-20 h-20 mx-auto mb-3 rounded-2xl overflow-hidden bg-white border-2 border-white/90 shadow-xl shadow-blue-950/40">
              <Image
                src="/nievas-logo.jpg"
                alt="Nievas Academia Deportiva"
                fill
                sizes="80px"
                className="object-cover"
                priority
              />
            </div>
            <h1 className="text-lg sm:text-xl font-black text-white tracking-wide uppercase font-sans flex items-center justify-center gap-2">
              <KeyRound className="w-5 h-5 text-cyan-300" />
              <span>Nueva Contraseña</span>
            </h1>
            <p className="text-xs text-blue-200 font-medium mt-0.5">
              Ingresá tu nueva clave para acceder al sistema
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-950/80 border border-rose-500/80 rounded-2xl flex items-start gap-2.5 text-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-300 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="space-y-4 text-center">
              <div className="p-4 bg-emerald-950/70 border border-emerald-400/60 rounded-2xl flex flex-col items-center gap-2 text-emerald-100 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-300" />
                <p className="font-bold text-sm text-white">¡Contraseña actualizada!</p>
                <p className="text-emerald-200">
                  Ya podés iniciar sesión con tu nueva contraseña. Redirigiendo al login...
                </p>
              </div>
              <Link
                href="/login"
                className="w-full py-3 px-4 bg-white hover:bg-blue-50 text-[#0F3E86] font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
              >
                Ir a Iniciar Sesión
              </Link>
            </div>
          ) : hasSession === false && !urlError ? (
            <div className="space-y-4 text-center">
              <div className="p-3.5 bg-amber-950/60 border border-amber-400/50 rounded-2xl text-amber-100 text-xs">
                No detectamos una sesión de recuperación activa. Solicitá un nuevo enlace desde la pantalla de inicio de sesión.
              </div>
              <Link
                href="/login"
                className="w-full py-3 px-4 bg-white hover:bg-blue-50 text-[#0F3E86] font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Volver al Login</span>
              </Link>
            </div>
          ) : urlError === "expired" ? (
            <Link
              href="/login"
              className="w-full py-3 px-4 bg-white hover:bg-blue-50 text-[#0F3E86] font-black rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Volver al Login</span>
            </Link>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-bold text-blue-100 uppercase tracking-wider"
                >
                  Nueva Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-10 pr-11 py-2.5 bg-[#0A2E65] border border-[#2056A8] focus:border-white focus:ring-2 focus:ring-white/20 rounded-xl text-white placeholder:text-blue-300/50 text-sm transition-all outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-blue-300 hover:text-white transition-colors cursor-pointer"
                    tabIndex={-1}
                    aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="confirm-new-password"
                  className="block text-xs font-bold text-blue-100 uppercase tracking-wider"
                >
                  Confirmar Nueva Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-blue-300">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="confirm-new-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repetí la contraseña"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#0A2E65] border border-[#2056A8] focus:border-white focus:ring-2 focus:ring-white/20 rounded-xl text-white placeholder:text-blue-300/50 text-sm transition-all outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending || hasSession === null}
                className="w-full py-3 px-4 bg-white hover:bg-blue-50 text-[#0F3E86] font-black rounded-xl shadow-lg shadow-black/20 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#0F3E86]" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#0F3E86]" />
                    <span>Guardar Nueva Contraseña</span>
                  </>
                )}
              </button>

              <div className="pt-1 text-center">
                <Link
                  href="/login"
                  className="text-xs text-cyan-300 hover:text-cyan-200 font-semibold hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver a Iniciar Sesión</span>
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
