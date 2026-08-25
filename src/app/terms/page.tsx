import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>
      <p className="text-gray-400 mb-8">Last updated: August 25, 2026</p>

      <div className="prose prose-invert prose-red max-w-none space-y-8">
        <section>
          <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
          <p className="text-gray-300 leading-relaxed">
            By accessing and using Gaana Hub (&quot;the Service&quot;), you agree to be bound by these Terms of Service.
            If you do not agree to these terms, please do not use the Service. Gaana Hub is operated by Gaana Hub Pvt. Ltd.
            (&quot;Company&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">2. Description of Service</h2>
          <p className="text-gray-300 leading-relaxed">
            Gaana Hub is a music distribution platform that enables independent artists and labels to distribute their
            music to various streaming platforms and digital stores worldwide, including but not limited to Spotify,
            Apple Music, YouTube Music, and Amazon Music.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">3. User Accounts</h2>
          <p className="text-gray-300 leading-relaxed">
            To use certain features of the Service, you must create an account. You agree to provide accurate, current,
            and complete information during registration and to update such information. You are responsible for
            safeguarding your password and for all activities that occur under your account.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">4. Content Ownership</h2>
          <p className="text-gray-300 leading-relaxed">
            You retain all rights, title, and interest in any music, artwork, or other content you upload to the Service.
            Gaana Hub does not claim ownership of your content. By uploading content, you grant Gaana Hub a limited
            license to distribute your content to the platforms you select.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">5. Content Guidelines</h2>
          <p className="text-gray-300 leading-relaxed">
            You represent and warrant that you own or have the necessary rights to all content you upload. You agree
            not to upload content that:
          </p>
          <ul className="list-disc list-inside text-gray-300 mt-2 space-y-1">
            <li>Infringes on intellectual property rights of others</li>
            <li>Contains malicious code or harmful content</li>
            <li>Is illegal or promotes illegal activities</li>
            <li>Is sexually explicit or pornographic</li>
            <li>Contains hate speech or promotes violence</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">6. Revenue and Payouts</h2>
          <p className="text-gray-300 leading-relaxed">
            Artists receive 100% of their royalties (minus any fees charged by streaming platforms). Gaana Hub charges
            a subscription fee as outlined in the pricing page. Payouts are processed when the available balance
            reaches the minimum payout threshold. All payouts are made in Indian Rupees (INR).
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">7. Termination</h2>
          <p className="text-gray-300 leading-relaxed">
            We reserve the right to suspend or terminate your account at any time for violation of these terms.
            You may also terminate your account at any time by contacting us. Upon termination, your right to use
            the Service ceases immediately.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">8. Limitation of Liability</h2>
          <p className="text-gray-300 leading-relaxed">
            Gaana Hub shall not be liable for any indirect, incidental, special, consequential, or punitive damages
            resulting from your use of or inability to use the Service. We do not guarantee uninterrupted or
            error-free service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">9. Changes to Terms</h2>
          <p className="text-gray-300 leading-relaxed">
            We reserve the right to modify these terms at any time. We will notify users of material changes via
            email or through the Service. Continued use of the Service after changes constitutes acceptance of
            the new terms.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-4">10. Contact</h2>
          <p className="text-gray-300 leading-relaxed">
            If you have any questions about these Terms, please contact us at{" "}
            <Link href="/contact" className="text-red-400 hover:text-red-300">support@gaanahub.com</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
