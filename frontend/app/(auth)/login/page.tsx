"use client";

import { LoginForm } from "@/components/auth/login-form";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <LoginForm />

      <div className="mt-4 text-sm flex gap-4">
        <Link href="/verify-otp" className="text-blue-600 hover:underline">
          Login with OTP
        </Link>

        <Link href="/forgot-password" className="text-blue-600 hover:underline">
          Forgot Password?
        </Link>
      </div>
    </div>
  );
}
