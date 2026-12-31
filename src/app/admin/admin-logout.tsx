"use client";

import { useRouter } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin-client";

export function AdminLogout() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await createAdminClient().auth.signOut({ scope: "local" });
        router.replace("/admin/login");
        router.refresh();
      }}
      className="rounded-lg border border-[#eee7e1] bg-white px-3 py-2 text-xs font-semibold text-[#6f665e]"
    >
      Sign out
    </button>
  );
}
