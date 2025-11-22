"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState(""); // email OR phone
  const [method, setMethod] = useState("email"); // "email" | "whatsapp"
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload =
      method === "email"
        ? { email: identifier, phone: null, method: "email" }
        : { phone: identifier, email: null, method: "whatsapp" };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/send-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data?.error || "Unable to send OTP.");
        setLoading(false);
        return;
      }

      // Go to verify page
      router.push(
        `/verify-otp?${method === "email"
          ? `email=${identifier}`
          : `phone=${identifier}`
        }&mode=reset`
      );
    } catch {
      setError("Network error. Check backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSendOTP}
      className="max-w-md space-y-4 p-6 bg-white border rounded-xl"
    >
      <h2 className="text-xl font-semibold text-center">Reset Password</h2>

      <Label>Enter Email or Phone</Label>
      <Input
        placeholder="email@example.com OR +911234567890"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        required
      />

      <Label>Send OTP via:</Label>
      <select
        className="border p-2 rounded"
        value={method}
        onChange={(e) => setMethod(e.target.value)}
      >
        <option value="email">Email</option>
        <option value="whatsapp">WhatsApp</option>
      </select>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Sending OTP..." : "Send OTP"}
      </Button>
    </form>
  );
}
