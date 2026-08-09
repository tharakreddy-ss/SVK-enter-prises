import type { Metadata } from "next";
import { LoginView } from "@/components/auth/login-view";
import { APP_NAME, COMPANY } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Sign in · ${APP_NAME}`,
  description: `Staff portal sign-in for ${COMPANY.legalName}.`,
};

export default function LoginPage() {
  return <LoginView />;
}
