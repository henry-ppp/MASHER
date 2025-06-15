"use client";

import { useState } from "react";

export default function SignUpPage() {
  /* ───────────────────────── form state ───────────────────────── */
  const [form, setForm] = useState({
    email: "",
    username: "",
    first: "",
    last: "",
    password: "",
  });
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | string
  >("idle");

  /* ───────────────────────── handlers ─────────────────────────── */
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    try {
      const r = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error(await r.text());
      setStatus("success");
      setForm({ email: "", username: "", first: "", last: "", password: "" });
    } catch (err: any) {
      setStatus(err.message ?? "error");
    }
  }

  /* ───────────────────────── UI ──────────────────────────────── */
  const inputCls = "w-full rounded-md border p-2";

  return (
    <main className="mx-auto max-w-md p-6 space-y-6">
      <h1 className="text-2xl font-bold text-center">Create an account</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          className={inputCls}
          name="email"
          type="email"
          required
          placeholder="UBC Email"
          value={form.email}
          onChange={handleChange}
        />
        <input
          className={inputCls}
          name="username"
          required
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
        />
        <div className="flex gap-2">
          <input
            className={`${inputCls} flex-1`}
            name="first"
            required
            placeholder="First name"
            value={form.first}
            onChange={handleChange}
          />
          <input
            className={`${inputCls} flex-1`}
            name="last"
            required
            placeholder="Last name"
            value={form.last}
            onChange={handleChange}
          />
        </div>
        <input
          className={inputCls}
          name="password"
          type="password"
          required
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="w-full rounded-md bg-blue-600 py-2 text-white disabled:opacity-50"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Creating…" : "Sign Up"}
        </button>
      </form>

      {status === "success" && (
        <p className="text-green-600 text-center">
          ✅ Account created! You can now sign in.
        </p>
      )}
      {status !== "idle" && status !== "success" && status !== "submitting" && (
        <p className="text-red-600 text-center">{status}</p>
      )}
    </main>
  );
}
