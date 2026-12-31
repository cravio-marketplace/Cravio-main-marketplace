"use client";

import { useEffect, useState } from "react";
import { createAdminClient } from "@/lib/supabase/admin-client";

const API = (process.env.NEXT_PUBLIC_CRAVIO_API_URL || "https://cravio-marketplace-jwlq.onrender.com").replace(/\/$/, "");
const fields = [
  ["service_fee_rate_bps", "Customer service fee (%)", 100],
  ["service_fee_min_kobo", "Minimum service fee (₦)", 100],
  ["service_fee_max_kobo", "Maximum service fee (₦)", 100],
  ["commission_rate_bps", "Vendor commission (%)", 100],
  ["commission_free_days", "Commission-free period (days)", 1],
  ["cash_owed_cap_kobo", "Cash outstanding cap (₦)", 100],
  ["settlement_due_days", "Settlement due (days)", 1],
] as const;

type Settings = Record<string, number | boolean>;

function validateSettings(values: Settings): string | null {
  for (const [key, label] of fields) {
    const value = values[key];
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
      return `${label} must be a non-negative whole number.`;
    }
  }

  if (Number(values.service_fee_rate_bps) > 10000) return "Customer service fee cannot exceed 100%.";
  if (Number(values.commission_rate_bps) > 10000) return "Vendor commission cannot exceed 100%.";
  if (Number(values.service_fee_max_kobo) < Number(values.service_fee_min_kobo)) {
    return "Maximum service fee must be greater than or equal to the minimum.";
  }
  if (Number(values.commission_free_days) > 3650) return "Commission-free period cannot exceed 3,650 days.";
  if (Number(values.settlement_due_days) < 1 || Number(values.settlement_due_days) > 365) {
    return "Settlement due period must be between 1 and 365 days.";
  }
  if (typeof values.first_order_fee_waived !== "boolean") return "First-order fee waiver must be selected.";
  return null;
}

export default function AdminSettings() {
  const [values, setValues] = useState<Settings>({});
  const [busy, setBusy] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [msg, setMsg] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      setBusy(true);
      setLoadError("");
      try {
        const supabase = createAdminClient();
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session) throw new Error("Your admin session has expired. Sign in again.");

        const response = await fetch(API + "/api/admin/settings", {
          headers: { Authorization: "Bearer " + session.access_token },
          cache: "no-store",
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "Unable to load platform settings.");

        const next: Settings = {};
        for (const [key] of fields) {
          const raw = (payload.data || []).find((entry: { key: string; value: unknown }) => entry.key === key)?.value;
          const numeric = raw === undefined ? 0 : Number(raw);
          if (!Number.isSafeInteger(numeric) || numeric < 0) {
            throw new Error(`The stored value for ${key} is invalid. No changes have been made.`);
          }
          next[key] = numeric;
        }
        const waiver = (payload.data || []).find((entry: { key: string; value: unknown }) => entry.key === "first_order_fee_waived")?.value;
        next.first_order_fee_waived = waiver === undefined ? true : waiver === true || waiver === "true";

        if (active) setValues(next);
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : "Unable to load platform settings.");
      } finally {
        if (active) setBusy(false);
      }
    }

    void loadSettings();
    return () => { active = false; };
  }, []);

  async function save() {
    if (saving || busy || loadError) return;
    const validationError = validateSettings(values);
    if (validationError) {
      setMsg(validationError);
      return;
    }
    if (reason.trim().length < 8) {
      setMsg("Enter a reason of at least 8 characters for the audit log.");
      return;
    }

    setSaving(true);
    setMsg("");
    try {
      const supabase = createAdminClient();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) throw new Error("Your admin session has expired. Sign in again.");

      const settings: Record<string, number | boolean> = {};
      for (const [key] of fields) settings[key] = Number(values[key]);
      settings.first_order_fee_waived = Boolean(values.first_order_fee_waived);

      const response = await fetch(API + "/api/admin/settings", {
        method: "PUT",
        headers: {
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ settings, reason: reason.trim() }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Unable to save platform settings.");

      setMsg("Settings saved. New orders will use the updated configuration.");
      setReason("");
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Could not save platform settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf8f6] p-5 md:p-9">
      <h1 className="text-3xl font-bold">Platform settings</h1>
      <p className="mt-2 text-sm text-[#8a837c]">Super Admin only. Changes apply to new orders and never rewrite existing order snapshots.</p>
      {busy ? (
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-white" aria-label="Loading platform settings" />
      ) : loadError ? (
        <section role="alert" className="mt-6 max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          <p>{loadError}</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-lg border border-red-200 bg-white px-4 py-2 font-semibold">Reload settings</button>
        </section>
      ) : (
        <section className="mt-6 max-w-3xl rounded-2xl border border-[#eee7e1] bg-white p-6">
          <h2 className="font-semibold">Fees and settlement policy</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {fields.map(([key, label, divisor]) => (
              <label key={key} className="text-sm font-medium">
                {label}
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={Number(values[key] || 0) / divisor}
                  onChange={(event) => setValues((current) => ({ ...current, [key]: Number(event.target.value) * divisor }))}
                  className="mt-2 w-full rounded-xl border border-[#e8e1da] px-3 py-3 outline-none focus:border-[#ff6b00]"
                />
              </label>
            ))}
          </div>
          <label className="mt-5 flex items-center gap-3 text-sm">
            <input type="checkbox" checked={Boolean(values.first_order_fee_waived)} onChange={(event) => setValues((current) => ({ ...current, first_order_fee_waived: event.target.checked }))} />
            Waive customer service fee on first order
          </label>
          <label className="mt-5 block text-sm font-medium">
            Reason for change
            <textarea value={reason} onChange={(event) => setReason(event.target.value.slice(0, 500))} minLength={8} maxLength={500} rows={3} placeholder="Explain why this platform policy is changing." className="mt-2 w-full rounded-xl border border-[#e8e1da] px-3 py-3 text-sm outline-none focus:border-[#ff6b00]" />
          </label>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="button" onClick={save} disabled={saving || busy} className="rounded-xl bg-[#ff6b00] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {saving ? "Saving…" : "Save configuration"}
            </button>
            {msg && <p role="status" className="text-sm text-[#766d65]">{msg}</p>}
          </div>
        </section>
      )}
      <p className="mt-4 max-w-3xl text-xs text-[#9a9188]">Commission rate and service fees are stored in basis points / kobo. The server performs all fee calculations. Per-vendor overrides take precedence over the global commission rate.</p>
    </main>
  );
}
