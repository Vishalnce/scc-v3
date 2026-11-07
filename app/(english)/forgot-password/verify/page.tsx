import { Suspense } from "react";
import VerifyForgotPassword from "@/Components/client/forgot-password/VerifyForgotPassword";

export default function ForgotPasswordVerifyPage() {
  return (
    <Suspense fallback={<p className="my-12 text-center">Loading reset link...</p>}>
      <VerifyForgotPassword />
    </Suspense>
  );
}
