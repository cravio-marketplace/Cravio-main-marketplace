import Link from "next/link";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(input: string | string[] | undefined): string {
  return Array.isArray(input) ? input[0] || "" : input || "";
}

export default async function PaymentCancelledPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const orderId = value(params.order_id);
  const hasOrder = /^\d+$/.test(orderId);
  const orderHref = hasOrder ? `/orders/${encodeURIComponent(orderId)}` : "/orders";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffdfb] px-5 py-16 text-[#1f1f1f]">
      <section className="w-full max-w-md rounded-3xl border border-[#eee9e5] bg-white p-7 text-center shadow-sm sm:p-9">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#fff3e9] text-3xl font-bold text-[#d66a20]">
          !
        </div>
        <p className="mt-6 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">
          FLUTTERWAVE CHECKOUT
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight">
          Payment cancelled
        </h1>
        <p className="mt-3 text-sm leading-6 text-[#817971]">
          You left the Flutterwave checkout before Cravio received a successful
          payment confirmation. Your order has not been marked as paid.
        </p>
        <div className="mt-5 rounded-xl bg-[#fff8f2] p-4 text-left text-xs leading-5 text-[#806b50]">
          {hasOrder ? (
            <>
              Your unpaid order remains available until its payment window
              expires. Return to the order page to check its latest status or
              try payment again.
            </>
          ) : (
            <>
              You can return to your orders to check the latest payment status.
            </>
          )}
          <br />
          If your bank account was debited, do not pay again until the
          transaction status has been checked.
        </div>
        <Link
          href={orderHref}
          className="mt-7 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#ff6b00] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#e85f00]"
        >
          {hasOrder ? "Back to order" : "Back to my orders"}
        </Link>
        <Link
          href="/"
          className="mt-3 inline-flex min-h-11 items-center justify-center px-5 py-2 text-xs font-bold text-[#817971] hover:text-[#1f1f1f]"
        >
          Return to Cravio home
        </Link>
      </section>
    </main>
  );
}
