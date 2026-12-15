import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | Cravio",
  description:
    "Learn what information Cravio collects, how it is used, and the choices available to customers and campus vendors.",
};

const sections = [
  {
    title: "1. Information we collect",
    body: (
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7">
        <li>
          <strong>Account information:</strong> details such as your name,
          email address, account role, and information associated with your
          account.
        </li>
        <li>
          <strong>Verification information:</strong> where you apply for student
          or staff verification, information such as your matriculation or
          staff identification details and the identity document you submit
          for review.
        </li>
        <li>
          <strong>Order information:</strong> selected vendor, items, quantities,
          preparation notes, pickup information, order status, and payment
          method.
        </li>
        <li>
          <strong>Marketplace activity:</strong> reviews, ratings, favorites,
          vendor application information, and messages or details you submit
          when requesting support.
        </li>
        <li>
          <strong>Technical information:</strong> information generated through
          use of the service, such as device, browser, diagnostic, and security
          data, to the extent made available by the application and its
          providers.
        </li>
      </ul>
    ),
  },
  {
    title: "2. How we use information",
    body: (
      <p className="mt-3 text-sm leading-7">
        Cravio uses information to create and manage accounts, authenticate
        users, review student and staff eligibility, process and manage orders,
        provide pickup information, support customers and vendors, display
        reviews, maintain marketplace integrity, investigate reported issues,
        protect the service, and meet applicable legal or operational
        requirements.
      </p>
    ),
  },
  {
    title: "3. Verification documents",
    body: (
      <p className="mt-3 text-sm leading-7">
        Identity documents submitted for student or staff verification are
        intended for eligibility review. Verification documents are stored in
        private Supabase Storage buckets and are not intended to be publicly
        accessible. Access is restricted through application permissions and
        storage policies to the account holder and authorized verification
        administrators, as applicable. Do not upload documents that are
        unrelated to the verification request. Do not send identity documents
        by ordinary support email.
      </p>
    ),
  },
  {
    title: "4. Information shared with vendors and providers",
    body: (
      <p className="mt-3 text-sm leading-7">
        When you place an order, the relevant vendor receives the information
        needed to prepare and hand over that order. This may include your
        customer and order details, selected items, preparation notes, and
        pickup information. Vendors do not need access to your verification
        documents to fulfil an order. Cravio also relies on service providers
        that support application hosting, authentication, database, storage,
        and related operations, including Supabase and its hosting providers.
        Those providers process information as needed to provide their
        services. Cravio does not sell personal information.
      </p>
    ),
  },
  {
    title: "5. Payments and order records",
    body: (
      <p className="mt-3 text-sm leading-7">
        Cash on Pickup is the active launch payment method. Order records may
        include the selected payment method and amounts relevant to the order
        and marketplace fees. Cravio does not ask users to send payment card
        details through the Help Centre. If additional payment methods are
        introduced, this policy will be updated to explain the relevant
        processing arrangements.
      </p>
    ),
  },
  {
    title: "6. Retention and deletion",
    body: (
      <p className="mt-3 text-sm leading-7">
        Cravio retains account, order, verification, support, security, and
        financial records for as long as they are reasonably needed for
        marketplace operations, verification, dispute handling, fraud
        prevention, record keeping, and applicable legal requirements.
        Retention periods may differ by record type. Cravio does not currently
        provide an instant self-service account deletion control. Closing or
        deleting an account may not immediately remove records that need to be
        retained for legitimate operational, security, dispute, or legal
        reasons. A request will be reviewed in light of those requirements.
      </p>
    ),
  },
  {
    title: "7. Your choices and privacy requests",
    body: (
      <p className="mt-3 text-sm leading-7">
        You can update supported profile information through Settings. You may
        contact Cravio to request access to, correction of, or deletion of
        personal information, or to raise a privacy concern. We may need to
        verify your identity before acting on a request. Some requests may be
        limited where information must be retained or where another lawful
        reason applies. Contact details are provided in the Help Centre.
      </p>
    ),
  },
  {
    title: "8. Keeping your account secure",
    body: (
      <p className="mt-3 text-sm leading-7">
        Keep your password and authentication codes private. Cravio support
        will not ask you to email your password or one-time authentication
        codes. If you believe someone has accessed your account without
        permission, contact Cravio promptly through the Help Centre.
      </p>
    ),
  },
  {
    title: "9. Changes to this policy",
    body: (
      <p className="mt-3 text-sm leading-7">
        Cravio may revise this policy when its services or data practices
        change. The effective date at the top of this page will be updated
        when a revised version is published. You should review this page
        periodically.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#fffdfb] px-5 py-12 text-[#1f1f1f]">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="text-xs font-bold text-[#b27a53]">
          ← Back to Cravio
        </Link>

        <p className="mt-8 text-[10px] font-extrabold tracking-[1.8px] text-[#b27a53]">
          YOUR INFORMATION
        </p>
        <h1 className="mt-2 text-4xl font-bold">Privacy Policy</h1>
        <p className="mt-3 text-sm text-[#898078]">
          Effective 15 December 2026
        </p>

        <p className="mt-8 text-sm leading-7">
          This Privacy Policy explains how Cravio collects, uses, stores, and
          shares information when you use its campus food marketplace as a
          customer or vendor. It should be read together with our Terms of
          Service. By using Cravio, you acknowledge that your information will
          be handled as described here and under applicable data protection
          requirements.
        </p>

        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.body}
          </section>
        ))}

        <section className="mt-8">
          <h2 className="text-xl font-bold">10. Contact Cravio</h2>
          <p className="mt-3 text-sm leading-7">
            For privacy questions or requests, contact Cravio at{" "}
            <a
              className="font-bold underline"
              href="mailto:craviomarketplace@gmail.com"
            >
              craviomarketplace@gmail.com
            </a>
            . Include enough information for us to understand your request, but
            do not email passwords, authentication codes, or identity
            documents.
          </p>
        </section>

        <p className="mt-8 text-xs leading-6 text-[#898078]">
          This policy is a product-facing privacy notice and does not replace
          legal advice. Before public launch, Cravio should obtain a
          jurisdiction-specific review, confirm its legal business identity
          and privacy contact arrangements, and document applicable retention
          periods and data-handling procedures.
        </p>

        <div className="mt-8 flex flex-wrap gap-4 text-xs font-bold">
          <Link href="/terms">Terms of Service</Link>
          <Link href="/help">Help Centre</Link>
        </div>
      </article>
    </main>
  );
}
