import type { Metadata } from "next";
import { AccountForm } from "../form.tsx";

export const metadata: Metadata = { title: "Log in" };

export default function Page() {
  return <AccountForm page="login" />;
}
