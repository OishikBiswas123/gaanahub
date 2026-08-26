"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  {
    q: "How do I upload my music?",
    a: "Sign up for a free account, go to your Dashboard, and click 'Upload Track'. Fill in the track details (title, genre, ISRC, cover art) and upload your audio file. We support MP3, WAV, FLAC, AAC, OGG, M4A, and AIFF formats up to 50MB.",
  },
  {
    q: "How long does distribution take?",
    a: "After you submit a track, our team reviews it within 24-48 hours. Once approved, your music is distributed to all selected platforms within 1-5 business days, depending on the platform.",
  },
  {
    q: "What audio formats are supported?",
    a: "We accept MP3, WAV, FLAC, AAC, OGG, WebM, M4A, and AIFF. For best quality, we recommend WAV or FLAC. The maximum file size is 50MB.",
  },
  {
    q: "How do I get paid?",
    a: "Revenue from streams and downloads is tracked in your Dashboard under 'Revenue'. Once your available balance reaches the minimum payout threshold (₹2,000), you can request a payout. Payments are processed to your Indian bank account via NEFT/RTGS or UPI.",
  },
  {
    q: "Can I delete or edit a track after uploading?",
    a: "Yes! Go to 'My Tracks' in your Dashboard. You can edit pending or rejected tracks, and delete any track. Approved tracks can only be edited after contacting support to unpublish them first.",
  },
  {
    q: "What is an ISRC code?",
    a: "An ISRC (International Standard Recording Code) is a unique 12-character identifier for your track. If you don't have one, Gaana Hub can generate one for you automatically during upload.",
  },
  {
    q: "Do I keep 100% of my royalties?",
    a: "Yes! Gaana Hub charges a flat subscription fee but takes zero commission from your earnings. You keep 100% of the royalties earned from streams and downloads on all platforms.",
  },
  {
    q: "What countries can I distribute to?",
    a: "You can distribute to 250+ countries and regions worldwide. By default, your music is set to 'Worldwide' distribution. You can customize which countries your music is available in during upload.",
  },
  {
    q: "How do I contact support?",
    a: "You can reach us through the Contact page or email us at support@gaanahub.com. Our team typically responds within 24 hours.",
  },
];

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-xl text-gray-400">
          Everything you need to know about Gaana Hub
        </p>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="bg-gray-800/50 rounded-lg border border-gray-700/50 overflow-hidden"
          >
            <button
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
              className="w-full flex items-center justify-between p-5 text-left"
            >
              <span className="font-medium text-white pr-4">{faq.q}</span>
              {openIndex === i ? (
                <ChevronUp className="w-5 h-5 text-gray-400 shrink-0" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />
              )}
            </button>
            {openIndex === i && (
              <div className="px-5 pb-5 text-gray-400 text-sm leading-relaxed">
                {faq.a}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="text-center mt-12">
        <p className="text-gray-400 mb-4">Still have questions?</p>
        <a
          href="/contact"
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-medium transition inline-block"
        >
          Contact Support
        </a>
      </div>
    </div>
  );
}
