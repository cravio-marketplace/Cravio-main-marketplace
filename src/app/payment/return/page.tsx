import { redirect } from "next/navigation";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(input: string | string[] | undefined): string {
  return Array.isArray(input) ? input[0] || "" : input || "";
}

export default async function FlutterwaveReturnPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const orderId = value(params.order_id);
  const status = value(params.status).toLowerCase();
  const transactionId = value(params.transaction_id);
  const txRef = value(params.tx_ref);

  if (!/^\d+$/.test(orderId)) {
    redirect("/orders");
  }

  if (["cancelled", "canceled", "failed"].includes(status)) {
    redirect(
      `/payment/cancelled?order_id=${encodeURIComponent(orderId)}&status=${encodeURIComponent(status)}`,
    );
  }

  const returnParams = new URLSearchParams({ payment: "return" });
  if (transactionId) returnParams.set("transaction_id", transactionId);
  if (txRef) returnParams.set("tx_ref", txRef);

  redirect(`/orders/${encodeURIComponent(orderId)}?${returnParams.toString()}`);
}
