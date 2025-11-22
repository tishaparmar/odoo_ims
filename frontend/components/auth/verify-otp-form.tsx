"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "@/components/ui/input-otp";

export function VerifyOtpForm() {
  const router = useRouter();
  const params = useSearchParams();

  const email = params.get("email");
  const phone = params.get("phone");
  const mode = params.get("mode") || "reset";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const payload = {
      email: email || null,
      phone: phone || null,
      otp,
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/verify-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data?.error || "Invalid OTP");
        return;
      }

      const resetToken = data?.data?.reset_token;
      if (!resetToken) {
        setError("Invalid server response.");
        return;
      }

      router.push(`/reset-password?token=${resetToken}`);
    } catch {
      setError("Server unreachable.");
    }
  };

  return (
    <form
      onSubmit={handleVerify}
      className="max-w-md space-y-4 p-6 bg-white border rounded-xl"
    >
      <p className="text-center">
        Enter OTP sent to <b>{email || phone}</b>
      </p>

      <div className="flex justify-center">
        <InputOTP maxLength={6} value={otp} onChange={setOtp}>
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>

          <InputOTPSeparator />

          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>

      {error && <p className="text-red-600 text-center">{error}</p>}

      <Button className="w-full">Verify OTP</Button>
    </form>
  );
}
