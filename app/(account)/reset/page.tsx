import type { Metadata } from "next";
import { AccountForm } from "../form.tsx";

export const metadata: Metadata = { title: "Reset password" };

export default function Page() {
  return <AccountForm page="reset" />;
}
