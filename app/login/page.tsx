import { LoginForm } from "@/components/forms/login-form";
import { APP_NAME, APP_TAGLINE, COMPANY } from "@/lib/constants";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="relative flex h-dvh items-center justify-center overflow-hidden bg-slate-950 px-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, #0f766e 0%, transparent 45%), radial-gradient(circle at 80% 70%, #1e293b 0%, transparent 40%)",
        }}
      />
      <div className="relative w-full max-w-md rounded-xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl backdrop-blur">
        <div className="mb-8">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-teal-400/90">
            {COMPANY.legalName}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            {APP_NAME}
          </h1>
          <p className="mt-2 text-sm text-slate-400">{APP_TAGLINE}</p>
        </div>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-slate-500">
          Super admin: superadmin@svk.local / superadmin123
          <br />
          Admin: admin@svk.local / admin123
        </p>
        <p className="mt-4 text-center text-sm">
          <Link href="/" className="text-teal-400 hover:text-teal-300">
            ← Back to website
          </Link>
        </p>
      </div>
    </div>
  );
}
