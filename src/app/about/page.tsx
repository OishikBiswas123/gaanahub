import Link from "next/link";
import { Globe, Users, Music, Target } from "lucide-react";

export default function AboutPage() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/20 to-transparent" />
        <div className="max-w-4xl mx-auto px-4 py-24 text-center relative">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            About <span className="text-red-400">Gaana Hub</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            We&apos;re on a mission to make music distribution accessible to every independent artist in India and beyond.
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="space-y-8">
          <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-gray-300 leading-relaxed">
              Gaana Hub was founded with a simple goal: to remove the barriers between independent artists and global audiences.
              We believe every artist deserves access to the same distribution channels as major labels, without the
              complicated contracts or excessive fees.
            </p>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Our Story</h2>
            <p className="text-gray-300 leading-relaxed">
              Started as a passion project by a group of music lovers and tech enthusiasts, Gaana Hub has grown into
              a platform serving thousands of independent artists across India. We understand the challenges artists face
              because we&apos;ve been there ourselves.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 text-center">
              <Music className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <h3 className="text-3xl font-bold">10,000+</h3>
              <p className="text-gray-400">Tracks Distributed</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 text-center">
              <Users className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <h3 className="text-3xl font-bold">2,500+</h3>
              <p className="text-gray-400">Active Artists</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 text-center">
              <Globe className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <h3 className="text-3xl font-bold">150+</h3>
              <p className="text-gray-400">Platforms Supported</p>
            </div>
            <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700 text-center">
              <Target className="w-10 h-10 text-red-400 mx-auto mb-3" />
              <h3 className="text-3xl font-bold">50+</h3>
              <p className="text-gray-400">Countries Reached</p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-3 text-red-400 font-bold text-xl">1</div>
                <h3 className="font-medium mb-1">Upload</h3>
                <p className="text-gray-400 text-sm">Upload your track with metadata and cover art</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-3 text-red-400 font-bold text-xl">2</div>
                <h3 className="font-medium mb-1">Review</h3>
                <p className="text-gray-400 text-sm">We review your track to ensure quality and compliance</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-red-600/20 rounded-full flex items-center justify-center mx-auto mb-3 text-red-400 font-bold text-xl">3</div>
                <h3 className="font-medium mb-1">Distribute</h3>
                <p className="text-gray-400 text-sm">Your music goes live on 150+ platforms worldwide</p>
              </div>
            </div>
          </div>

          <div className="text-center bg-gray-800/50 rounded-xl p-8 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Ready to Start?</h2>
            <p className="text-gray-400 mb-6">Join thousands of independent artists already using Gaana Hub</p>
            <Link href="/register" className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-lg font-medium transition inline-block">
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
