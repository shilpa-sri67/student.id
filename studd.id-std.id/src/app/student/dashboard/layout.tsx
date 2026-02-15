
'use client';
import { Header } from "@/components/header";

const LOGGED_IN_STUDENT_KEY = 'loggedInStudent';


export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  
  return (
    <div className="min-h-screen bg-background">
      {/* The Header is simplified and will get user data via props from the page */}
      <main className="p-0">
        {children}
      </main>
    </div>
  );
}
