"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/reset-password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset_token: token, new_password: password }),
      }
    );

    const data = await res.json();

    if (!res.ok || !data.success) {
      setError(data?.error || "Could not reset password.");
      return;
    }

    router.push("/login");
  };

  return (
    <form
      onSubmit={handleReset}
      className="max-w-md space-y-4 p-6 bg-white border rounded-xl"
    >
      <h2 className="text-xl font-semibold text-center">New Password</h2>

      <Input
        type="password"
        placeholder="Enter new password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      {error && <p className="text-red-600 text-center">{error}</p>}

      <Button className="w-full" type="submit">
        Update Password
      </Button>
    </form>
  );
}
