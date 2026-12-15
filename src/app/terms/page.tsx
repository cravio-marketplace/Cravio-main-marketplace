import Link from "next/link";

export const metadata = {
  title: "Terms of Service | Cravio",
  description:
    "Terms governing customer and vendor use of the Cravio campus food marketplace.",
};

const sections = [
  {
    title: "1. Accounts and eligibility",
    text: "You must provide accurate information, keep your login credentials secure, and use only an account you are authorized to access. Customers must complete the applicable student or staff verification before checkout. Vendors must complete Cravio's application and verification process and remain approved to operate on the platform. Creating an account or selecting a vendor account option does not guarantee approval.",
  },
  {
    title: "2. Placing and accepting orders",
    text: "At launch, Cravio supports pickup orders only. Each order is placed with one vendor. Before submitting, review the vendor, items, quantities, prices, preparation notes, pickup details, and displayed fees. Orders are subject to item availability and vendor acceptance. A submitted order is not a guarantee that the vendor has accepted it. Follow the order status shown in the app and contact support if the status appears incorrect.",
  },
  {
    title: "3. Pickup and collection",
    text: "Customers are responsible for collecting accepted orders at the pickup location and following the instructions shown in the app or provided by the vendor. Check the order details before travelling to collect it. Do not mark an order as collected or completed unless the handover has taken place. Vendors are responsible for preparing accepted orders and handing them to the correct customer after checking the pickup information requested by Cravio.",
  },
  {
    title: "4. Payment and customer service fees",
    text: "Cash on Pickup is the active launch payment method. Customers pay the vendor at collection. The service fee, if any, is shown at checkout and forms part of the amount due for the order. The first-order service-fee waiver and any applicable minimum or maximum fee are applied by the platform as displayed at checkout. Do not pay through an external link or method presented as a Cravio payment unless Cravio has officially enabled that method in the app. Online payments are not available unless explicitly displayed as active.",
  },
  {
    title: "5. Cancellations, failed orders and refunds",
    text: "Order cancellation and fulfilment depend on the order's status and the circumstances. Do not assume an order has been cancelled until the app shows the relevant status or Cravio confirms the outcome. If a vendor cannot fulfil an order, Cravio may record the order as cancelled or unfulfilled. Any service fee charged for an order that is cancelled or unfulfilled is subject to reversal or refund under the platform's applicable fee rules. Because Cash on Pickup is the active launch method, Cravio does not collect the food-order amount through an online payment provider at launch. If you have already paid cash and a dispute arises, contact Cravio promptly with your order ID and details; Cravio will review the report and communicate the outcome. A refund record or decision in the app should not be treated as proof that cash has already been returned to you.",
  },
  {
    title: "6. Vendor obligations and marketplace fees",
    text: "Vendors must provide accurate business, menu, price, and availability information; keep listings current; handle accepted orders professionally; protect customer information; and comply with applicable food-safety, consumer-protection, and campus requirements. Vendors must not use customer contact or pickup information for unrelated purposes. Vendor commission and settlement obligations are communicated through the vendor platform and applicable vendor terms. Vendors are responsible for reviewing their order, fee, and outstanding balance records and settling amounts due to Cravio according to the platform's settlement process. Cravio may restrict cash-order access where outstanding obligations exceed the platform's stated limits.",
  },
  {
    title: "7. Reviews and marketplace conduct",
    text: "Reviews must be based on genuine completed purchases and must be honest and relevant. Users must not submit fabricated reviews, harassment, threats, unlawful content, false verification information, or another person's personal information without authorization. You must not attempt unauthorized access, interfere with the platform, abuse promotions or marketplace features, or misuse another user's account or data.",
  },
  {
    title: "8. Account restrictions and suspension",
    text: "Cravio may investigate suspected misuse and restrict or suspend access where reasonably necessary to protect users, vendors, the marketplace, or comply with applicable law. Where appropriate, Cravio may request further information or explain the reason for a restriction. Restrictions do not remove obligations relating to completed orders, outstanding fees, disputes, or records that must be retained.",
  },
  {
    title: "9. Service availability and changes",
    text: "Cravio may update, maintain, suspend, or discontinue features. The service may be temporarily unavailable because of maintenance, connectivity issues, security incidents, or circumstances outside Cravio's reasonable control. Features that are not displayed as active in the app are not part of the available launch service.",
  },
  {
    title: "10. Privacy and contact",
    text: "Cravio handles personal information as described in the Privacy Policy. For order issues, vendor enquiries, or questions about these terms, contact Cravio through the Help Centre or email craviomarketplace@gmail.com. Include the relevant order ID where applicable. Do not send passwords, authentication codes, or identity documents by email.",
  },
  {
    title: "11. Updates to these terms",
    text: "Cravio may revise these terms as the marketplace, its features, or its operating requirements change. The effective date at the top of this page will be updated when a revised version is published. Continued use after updated terms are published is subject to the revised terms, to the extent permitted by applicable law.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-xs font-bold text-[#b27a53]">
          ← Back to Cravio
        </Link>

        <p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">
          MARKETPLACE RULES
        </p>
        <h1 className="mt-2 text-4xl font-bold">Terms of Service</h1>
        <p className="mt-3 text-sm text-[#898078]">
          Effective 15 December 2026
        </p>

        <p className="mt-8 text-sm leading-7">
          These Terms of Service govern your access to and use of Cravio's
          campus food marketplace as a customer or vendor. By creating an
          account or using the service, you agree to these terms and any
          applicable campus requirements displayed in the product. Please
          read them together with the Privacy Policy.
        </p>

        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-bold">{section.title}</h2>
            <p className="mt-3 text-sm leading-7">{section.text}</p>
          </section>
        ))}

        <p className="mt-8 text-xs leading-6 text-[#898078]">
          These terms are a product-facing draft and are not a substitute for
          legal advice. Cravio should obtain review by qualified counsel in
          its operating jurisdiction before public launch, including review
          of consumer rights, food-business obligations, vendor settlement
          terms, liability, and dispute procedures.
        </p>

        <div className="mt-8 flex flex-wrap gap-4 text-xs font-bold">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/help">Help Centre</Link>
        </div>
      </article>
    </main>
  );
}
