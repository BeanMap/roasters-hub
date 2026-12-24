import { AccountAreaProvider } from "@/components/shared/AuthProvider";
import { requireAdminPage } from "@/lib/auth";
import { AdminNav } from "./_components/AdminNav";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const adminName = await requireAdminPage();

  return (
    <AccountAreaProvider locale={locale}>
      <div className="min-h-screen bg-surface-container-low">
        <AdminNav name={adminName} />
        {children}
      </div>
    </AccountAreaProvider>
  );
}
