import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await requireSession();

  if (session.role === "STUDENT") redirect("/student");
  if (session.role === "MENTOR") redirect("/mentor");
  redirect("/student");
}
