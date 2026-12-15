import Link from "next/link";

export const metadata = {
  title: "Help Centre | Cravio",
  description: "Guidance and support for Cravio customers and campus vendors.",
};

const faqs = [
  [
    "How do I place an order?",
    "Sign in, choose a campus vendor, add available items to your cart, enter any required pickup details, and submit your order. At launch, each order is placed with one vendor and collected in person.",
  ],
  [
    "Which payment methods are available?",
    "Cash on Pickup is the active launch payment method. Pay the vendor when you collect your order. Online payment options will appear only when Cravio officially enables them.",
  ],
  [
    "Why can't I check out?",
    "Checkout is available to customers with approved student or staff verification. Open Settings to check your verification status and follow the instructions to complete or resubmit your verification if needed.",
  ],
  [
    "How do I collect my order?",
    "Check your order details for its current status and pickup instructions. Collect from the stated pickup point and show the vendor the pickup information requested in the app.",
  ],
  [
    "Can I cancel an order?",
    "Order cancellation depends on the order's current status and the applicable cancellation rules. Check the order details first. If you cannot resolve the issue in the app, contact Cravio Support and include your order ID.",
  ],
  [
    "What if an item is unavailable or my order has a problem?",
    "Check the order status and contact Cravio Support. Include your order ID, campus, vendor name, a short description of the issue, and any relevant status shown in the app. Do not email passwords or identity documents.",
  ],
  [
    "How do I become a vendor?",
    "Start the vendor application and submit the requested business information and documents. Vendor access is subject to Cravio's review and approval.",
  ],
  [
    "How can vendors get help?",
    "Email Cravio Support from the address below. Include your registered business name, campus, and a clear description of the issue. For an order-related issue, include the order ID. Never send your password or authentication codes.",
  ],
  [
    "Can I change or delete my account?",
    "You can update supported profile information and request an email change in Settings. Self-service account deletion is not currently available. Contact Cravio Support to submit an account request for review.",
  ],
];

export default function HelpPage() {
  const supportEmail =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "craviomarketplace@gmail.com";

  return (
    <main className="min-h-screen bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-xs font-bold text-[#b27a53]">
          ← Back to Cravio
        </Link>

        <p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">
          WE CAN HELP
        </p>
        <h1 className="mt-2 text-4xl font-bold">Help Centre</h1>
        <p className="mt-3 text-sm text-[#898078]">
          Quick answers and support for customers and campus vendors.
        </p>

        <div className="mt-8 space-y-3">
          {faqs.map(([question, answer]) => (
            <section
              key={question}
              className="rounded-2xl border border-[#eee9e5] bg-white p-5"
            >
              <h2 className="font-bold">{question}</h2>
              <p className="mt-2 text-sm leading-7 text-[#6f6861]">
                {answer}
              </p>
            </section>
          ))}
        </div>

        <section className="mt-8 rounded-2xl bg-[#dfffd6] p-5">
          <h2 className="font-bold">Still need help?</h2>
          <p className="mt-2 text-sm leading-7">
            Email Cravio Support at{" "}
            <a
              className="font-bold underline"
              href={`mailto:${supportEmail}`}
            >
              {supportEmail}
            </a>
            . Include your order ID where relevant, along with your campus and a
            short description of the issue. Never send your password,
            authentication codes, or identity documents by email.
          </p>
        </section>

        <div className="mt-8 flex flex-wrap gap-4 text-xs font-bold">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </div>
      </article>
    </main>
  );
}
