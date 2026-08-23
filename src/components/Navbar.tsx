"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Music, Menu, X, LogOut, Shield } from "lucide-react";

export default function Navbar() {
  const { data: session, status } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    window.location.href = "/";
  };

  return (
    <nav className="bg-gray-900/95 backdrop-blur border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 text-red-400 font-bold text-xl">
            <Music className="w-6 h-6" />
            Gaana Hub
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {status === "authenticated" && session?.user && (
              <>
                <Link href="/dashboard" className="text-gray-300 hover:text-white transition">Dashboard</Link>
                {(session.user as any).role === "admin" && (
                  <Link href="/admin" className="text-gray-300 hover:text-white transition flex items-center gap-1">
                    <Shield className="w-4 h-4" /> Admin
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {status === "authenticated" && session?.user ? (
              <div className="flex items-center gap-3">
                <span className="text-gray-400 text-sm">{session.user.name || session.user.email}</span>
                <button onClick={handleSignOut} className="text-gray-400 hover:text-white transition">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : status === "loading" ? (
              <div className="w-20 h-5 bg-gray-800 rounded animate-pulse" />
            ) : (
              <>
                <Link href="/login" className="text-gray-300 hover:text-white transition px-3 py-1.5">Login</Link>
                <Link href="/register" className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-lg transition">Register</Link>
              </>
            )}
          </div>

          <button className="md:hidden text-gray-300" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-800 bg-gray-900 px-4 py-4 space-y-3">
          {status === "authenticated" && session?.user && (
            <>
              <Link href="/dashboard" className="block text-gray-300 hover:text-white" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              {(session.user as any).role === "admin" && (
                <Link href="/admin" className="block text-gray-300 hover:text-white" onClick={() => setMobileOpen(false)}>Admin</Link>
              )}
            </>
          )}
          {status === "authenticated" && session?.user ? (
            <button onClick={() => { handleSignOut(); setMobileOpen(false); }} className="text-gray-300 hover:text-white">Sign Out</button>
          ) : (
            <>
              <Link href="/login" className="block text-gray-300 hover:text-white" onClick={() => setMobileOpen(false)}>Login</Link>
              <Link href="/register" className="block text-red-400 hover:text-red-300" onClick={() => setMobileOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
