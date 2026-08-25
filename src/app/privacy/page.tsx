import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>
      <p className="text-gray-400 mb-8">Last updated: August 25, 2026</p>

      <div className="prose prose-invert prose-red max-w-none space-y-8">
        <section>
          <h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2>
          <p className="text-gray-300 leading-relaxed">
            We collect information you provide directly to us, including:
          </p>
          <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
            <li>Account information (name, email address, password)</li>
            <li>Artist profile information (bio, social links, avatar)</li>
            <li>Music content and metadata you upload</li>
            <li>Payment and banking information for payouts</li>
            <li>Communications you send to us</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">2. How We Use Your Information</h2>
          <p className="text-gray-300 leading-relaxed">
            We use the information we collect to:
          </p>
          <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
            <li>Provide, maintain, and improve the Service</li>
            <li>Process transactions and send related information</li>
            <li>Send technical notices, updates, and support messages</li>
            <li>Respond to your comments and questions</li>
            <li>Analyze usage patterns to improve the Service</li>
            <li>Detect, prevent, and address fraud and abuse</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">3. Information Sharing</h2>
          <p className="text-gray-300 leading-relaxed">
            We do not sell your personal information. We may share your information with:
          </p>
          <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
            <li>Streaming platforms and distributors to deliver your music</li>
            <li>Service providers who assist in operating the Service</li>
            <li>Law enforcement when required by law</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">4. Data Security</h2>
          <p className="text-gray-300 leading-relaxed">
            We implement appropriate technical and organizational measures to protect your personal information
            against unauthorized access, alteration, disclosure, or destruction. However, no method of
            transmission over the Internet is 100% secure.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">5. Data Retention</h2>
          <p className="text-gray-300 leading-relaxed">
            We retain your personal information for as long as your account is active or as needed to provide
            the Service. We will also retain your information as necessary to comply with legal obligations,
            resolve disputes, and enforce our agreements.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">6. Your Rights</h2>
          <p className="text-gray-300 leading-relaxed">
            You have the right to:
          </p>
          <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
            <li>Access the personal information we hold about you</li>
            <li>Request correction of inaccurate information</li>
            <li>Request deletion of your personal information</li>
            <li>Object to processing of your personal information</li>
            <li>Request data portability</li>
            <li>Withdraw consent at any time</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">7. Cookies</h2>
          <p className="text-gray-300 leading-relaxed">
            We use cookies and similar technologies to maintain your session and remember your preferences.
            You can instruct your browser to refuse all cookies, though some features of the Service may
            not function properly without them.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">8. Children&apos;s Privacy</h2>
          <p className="text-gray-300 leading-relaxed">
            The Service is not directed to individuals under 13. We do not knowingly collect personal information
            from children under 13. If you become aware that a child has provided us with personal information,
            please contact us.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">9. Changes to This Policy</h2>
          <p className="text-gray-300 leading-relaxed">
            We may update this Privacy Policy from time to time. We will notify you of any changes by posting
            the new Privacy Policy on this page and updating the &quot;Last updated&quot; date.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">10. Contact Us</h2>
          <p className="text-gray-300 leading-relaxed">
            If you have any questions about this Privacy Policy, please contact us at{" "}
            <Link href="/contact" className="text-red-400 hover:text-red-300">privacy@gaanahub.com</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
