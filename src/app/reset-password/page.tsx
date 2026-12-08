import { Suspense } from "react";
import { Metadata } from "next";
import { ResetPasswordClient } from "@/components/auth/ResetPasswordClient";

export const metadata: Metadata = {
  title: "Restablecer Contraseña | Nievas Academia Deportiva",
  description: "Creá una nueva contraseña para tu cuenta de Nievas Academia Deportiva.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordClient />
    </Suspense>
  );
}
