import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Topbar } from "@/components/nav/Topbar";
import { Sidebar } from "@/components/nav/Sidebar";
import { SignOutButton } from "@/components/auth/sign-out-button";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/auth/sign-in");

  return (
    <div className="min-h-screen md:flex">
      <Topbar right={<SignOutButton />} />

      {/* Sidebar */}
      <div className="pt-14 md:pt-14">
        <Sidebar />
      </div>

      {/* Content */}
      <main id="content" className="flex-1 pt-14 md:pt-14 md:ml-64 p-4">
        {children}
      </main>
    </div>
  );
}