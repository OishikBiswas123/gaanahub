import { LayoutDashboard, Upload, Music, Disc, BarChart3, Wallet, User, Shield, Users, Settings } from "lucide-react";

export const dashboardItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Upload Track", href: "/dashboard/upload", icon: Upload },
  { label: "My Tracks", href: "/dashboard/tracks", icon: Music },
  { label: "My Albums", href: "/dashboard/albums", icon: Disc },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
  { label: "Revenue", href: "/dashboard/revenue", icon: Wallet },
  { label: "Profile", href: "/dashboard/profile", icon: User },
];

export const adminItems = [
  { label: "Overview", href: "/admin", icon: Shield },
  { label: "Artists", href: "/admin/artists", icon: Users },
  { label: "Tracks", href: "/admin/tracks", icon: Music },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Payouts", href: "/admin/payouts", icon: Wallet },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];
