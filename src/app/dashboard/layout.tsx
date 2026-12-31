import { DashboardShell } from "@/components/DashboardShell";
import { requireAuthenticatedOwner } from "@/lib/auth-server";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { email, profile } = await requireAuthenticatedOwner();

  return (
    <DashboardShell email={email} isAdmin={profile?.role === "admin"}>
      {children}
    </DashboardShell>
  );
}
