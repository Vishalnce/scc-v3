import { Suspense } from "react";
import VerifyEmailAndSignup from "@/Components/ui/client/signup/VerifyEmailAndSignup";

export default function CreateAccountPage() {
  return (
    <Suspense fallback={<p className="my-12 text-center">Verifying your email link...</p>}>
      <VerifyEmailAndSignup />
    </Suspense>
  );
}
