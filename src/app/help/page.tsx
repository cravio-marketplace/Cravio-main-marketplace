import Link from "next/link";

export const metadata = { title: "Help Centre | Cravio", description: "Guidance for Cravio customers and campus vendors." };

const faqs = [
  ["How do I place an order?", "Sign in, choose a campus vendor, add available items to your cart, enter pickup details and submit the order. At launch, each order is placed with one vendor and collected in person."],
  ["Which payment methods are available?", "Cash on Pickup is the active launch payment method. Online payment options will appear only when Cravio enables them."],
  ["Why can't I check out?", "Customer checkout requires approved student verification. Check your verification status in Settings and complete or resubmit the student ID form if needed."],
  ["How do I collect my order?", "Follow the pickup point and instructions shown in your order details. Check the order status and show the vendor the pickup information requested by the app."],
  ["How do I become a vendor?", "Start the vendor application and submit the requested business information and documents. Vendor access is subject to Cravio review and approval."],
  ["What if an item is unavailable or my order has a problem?", "Check the order status first. Keep your order details and contact Cravio through the support contact configured for your campus."],
  ["Can I change or delete my account?", "You can update supported profile information and request an email change in Settings. Self-service account deletion is not currently available; account requests must be reviewed by Cravio."],
];

export default function HelpPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
  return <main className="min-h-screen bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]"><article className="mx-auto max-w-3xl"><Link href="/" className="text-xs font-bold text-[#b27a53]">← Back to Cravio</Link><p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">WE CAN HELP</p><h1 className="mt-2 text-4xl font-bold">Help Centre</h1><p className="mt-3 text-sm text-[#898078]">Quick answers for customers and campus vendors.</p><div className="mt-8 space-y-3">{faqs.map(([q,a])=><section key={q} className="rounded-2xl border border-[#eee9e5] bg-white p-5"><h2 className="font-bold">{q}</h2><p className="mt-2 text-sm leading-7 text-[#6f6861]">{a}</p></section>)}</div><section className="mt-8 rounded-2xl bg-[#dfffd6] p-5"><h2 className="font-bold">Still need help?</h2>{supportEmail ? <p className="mt-2 text-sm">Email Cravio Support at <a className="font-bold underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>. Include your order ID where relevant. Do not email passwords or identity documents.</p> : <p className="mt-2 text-sm leading-7">Cravio's support email has not yet been configured for this deployment. The launch team must set the <code>NEXT_PUBLIC_SUPPORT_EMAIL</code> environment variable before publishing this page as the live support channel.</p>}</section><div className="mt-8 flex gap-4 text-xs font-bold"><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms of Service</Link></div></article></main>;
}
