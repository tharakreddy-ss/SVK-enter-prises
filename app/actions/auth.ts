"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

function dbHint(message: string) {
  const m = message.toLowerCase();
  if (
    m.includes("mongodb") ||
    m.includes("server selection") ||
    m.includes("enotfound") ||
    m.includes("authentication failed") ||
    m.includes("ip") ||
    m.includes("whitelist") ||
    m.includes("econnrefused") ||
    m.includes("prisma") ||
    m.includes("p1001") ||
    m.includes("p1000")
  ) {
    return "Cannot reach the database from Vercel. Set DATABASE_URL in Vercel env and allow access in Atlas → Network Access (0.0.0.0/0 for testing).";
  }
  return null;
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (!process.env.AUTH_SECRET && !process.env.NEXTAUTH_SECRET) {
    return {
      error:
        "AUTH_SECRET is missing on this deployment. Add it in Vercel → Project → Settings → Environment Variables, then redeploy.",
    };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error:
        "DATABASE_URL is missing on this deployment. Add your MongoDB Atlas URI in Vercel env, then redeploy.",
    };
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/portal",
    });
    return {};
  } catch (error) {
    // Successful signIn throws NEXT_REDIRECT — rethrow so Next.js can redirect
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }

    if (error instanceof AuthError) {
      const nested =
        error.cause && typeof error.cause === "object" && "err" in error.cause
          ? (error.cause as { err?: unknown }).err
          : error.cause;
      const nestedMessage =
        nested instanceof Error
          ? nested.message
          : typeof nested === "string"
            ? nested
            : error.message;

      if (nestedMessage.includes("DATABASE_UNREACHABLE")) {
        return {
          error:
            "Cannot reach MongoDB from Vercel. In Atlas → Network Access, allow 0.0.0.0/0 (or Vercel IPs). Confirm DATABASE_URL is set for Production + Preview.",
        };
      }

      const hint = dbHint(nestedMessage);
      if (hint) return { error: hint };

      if (String(error.type) === "Configuration") {
        return {
          error:
            "Auth configuration error. Set AUTH_SECRET (and AUTH_TRUST_HOST=true) in Vercel, then redeploy.",
        };
      }

      return { error: "Invalid email or password" };
    }

    if (error instanceof Error) {
      if (error.message.includes("DATABASE_UNREACHABLE")) {
        return {
          error:
            "Cannot reach MongoDB from Vercel. In Atlas → Network Access, allow 0.0.0.0/0 (or Vercel IPs). Confirm DATABASE_URL is set for Production + Preview.",
        };
      }
      const hint = dbHint(error.message);
      if (hint) return { error: hint };
    }

    throw error;
  }
}
