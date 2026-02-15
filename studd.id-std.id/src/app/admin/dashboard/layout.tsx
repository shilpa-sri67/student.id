import { AdminHeader } from "@/components/admin-header";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <AdminHeader />
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
      </main>
    </div>
  );
}
