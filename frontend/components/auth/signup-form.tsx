"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignupForm() {
  const [form, setForm] = useState({
    login_id: "",
    email: "",
    password: "",
    phone: "",
    role: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) return setError(data.detail || "Signup failed");

    setSuccess("Account created successfully!");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md bg-white p-6 border rounded-xl">
      <Label>Login ID</Label>
      <Input value={form.login_id} onChange={(e) => setForm({ ...form, login_id: e.target.value })} required />

      <Label>Email</Label>
      <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />

      <Label>Password</Label>
      <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />

      <Label>Phone (optional)</Label>
      <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />

      <Label>Role</Label>
      <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />

      {error && <p className="text-red-600 text-sm">{error}</p>}
      {success && <p className="text-green-600 text-sm">{success}</p>}

      <Button className="w-full" type="submit">Signup</Button>
    </form>
  );
}
