import { Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen">
      <div className="w-64 bg-gray-900 border-r border-gray-800 hidden lg:block" />
      <div className="flex-1 p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-400 animate-spin" />
      </div>
    </div>
  );
}
