import type { Metadata } from "next";
import { AccountForm } from "../form.tsx";

export const metadata: Metadata = { title: "Sign up" };

export default function Page() {
  return <AccountForm page="signup" />;
}
