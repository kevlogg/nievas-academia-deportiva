"use client";

import React, { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";
import { PWA_INSTALL_EVENT } from "@/components/pwa/PwaManager";

interface InstallAppButtonProps {
  variant?: "navbar" | "card";
}

export function InstallAppButton({ variant = "navbar" }: InstallAppButtonProps) {
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const checkStandalone = () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.includes("android-app://");

    setIsStandalone(checkStandalone());

    const handleInstalled = () => setIsStandalone(true);
    window.addEventListener("appinstalled", handleInstalled);
    return () => window.removeEventListener("appinstalled", handleInstalled);
  }, []);

  if (isStandalone) {
    return null;
  }

  const handleClick = () => {
    window.dispatchEvent(new Event(PWA_INSTALL_EVENT));
  };

  if (variant === "card") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className="mt-4 w-full py-3 px-4 rounded-2xl bg-[#0c1933]/90 hover:bg-[#13264d] border border-cyan-400/35 text-cyan-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-950/30 transition-all active:scale-[0.98] cursor-pointer"
      >
        <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>Instalar App en el celular</span>
        <Download className="w-4 h-4 text-cyan-300 shrink-0" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-14 h-14 sm:w-auto sm:h-12 sm:px-3.5 bg-cyan-400/20 hover:bg-cyan-400/30 border border-cyan-300/40 text-cyan-100 hover:text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 shadow-sm active:scale-95"
      title="Descargar e instalar aplicación en tu dispositivo"
    >
      <Download className="w-5 h-5 sm:w-4 sm:h-4 text-cyan-300" />
      <span className="hidden sm:inline font-bold">Instalar App</span>
    </button>
  );
}
