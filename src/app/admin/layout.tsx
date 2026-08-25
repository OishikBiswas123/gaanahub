"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import { adminItems } from "@/lib/sidebar-items";
import { Loader2 } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session && (session.user as any).role !== "admin") router.push("/dashboard");
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 text-red-400 animate-spin" />
      </div>
    );
  }

  if (!session || (session.user as any).role !== "admin") {
    router.push("/dashboard");
    return null;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar items={adminItems} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
