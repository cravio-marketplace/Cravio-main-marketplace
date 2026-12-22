"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

type Props = { fallback: string; children?: React.ReactNode; className?: string };

export default function BackButton({ fallback, children = "Back", className = "" }: Props) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        const index = typeof window !== "undefined" ? window.history.state?.idx : 0;
        if (typeof index === "number" && index > 0) router.back();
        else router.replace(fallback);
      }}
      className={`inline-flex min-h-10 items-center gap-2 text-xs font-bold text-[#8b8179] transition hover:text-[#ff6b00] ${className}`}
    >
      <ArrowLeft size={14} /> {children}
    </button>
  );
}
