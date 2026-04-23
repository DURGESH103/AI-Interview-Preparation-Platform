"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Code2, Mic, BarChart3, BookOpen, ArrowRight, CheckCircle, Zap, Shield, Trophy } from "lucide-react";

const features = [
  { icon: Code2, title: "Live Coding IDE", desc: "Monaco editor with JS, Python & Java support. AI evaluates your code like a FAANG interviewer." },
  { icon: Mic, title: "Voice HR Interviews", desc: "Real-time speech-to-text AI interviews. Get scored on confidence, clarity, and content." },
  { icon: BarChart3, title: "Performance Analytics", desc: "Topic heatmaps, score trends, and weak area detection to focus your prep." },
  { icon: BookOpen, title: "AI Study Plans", desc: "Personalized 7-day plans generated from your weak areas and performance data." },
  { icon: Trophy, title: "Leaderboard", desc: "Compete with peers, maintain daily streaks, and track your ranking." },
  { icon: Shield, title: "Company-Specific Prep", desc: "Curated question sets for Google, Amazon, Microsoft with difficulty tags." },
];

const stats = [
  { value: "500+", label: "Interview Questions" },
  { value: "10K+", label: "Users Prepared" },
  { value: "94%", label: "Success Rate" },
  { value: "3 min", label: "Avg Feedback Time" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Nav */}
      <nav className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Brain className="w-7 h-7 text-violet-500" />
          <span className="font-bold text-lg">InterviewAI</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">Login</Button>
          </Link>
          <Link href="/register">
            <Button size="sm" className="bg-violet-600 hover:bg-violet-700">Get Started Free</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Badge className="bg-violet-500/10 text-violet-400 border-violet-500/30 mb-6">
            <Zap className="w-3 h-3 mr-1" /> Powered by GPT-4o
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Ace Your Next
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400"> Tech Interview</span>
          </h1>
          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            AI-powered mock interviews for FAANG and top tech companies. Practice coding, HR rounds, and get real-time feedback like a senior interviewer.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-violet-600 hover:bg-violet-700 text-base px-8">
                Start Practicing Free <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-zinc-700 text-zinc-300 hover:text-white text-base px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20"
        >
          {stats.map(({ value, label }) => (
            <div key={label} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <p className="text-3xl font-bold text-violet-400">{value}</p>
              <p className="text-sm text-zinc-400 mt-1">{label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">Everything You Need to Get Hired</h2>
          <p className="text-zinc-400">A complete interview prep system, not just a question bank.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 hover:border-violet-500/50 transition-colors"
            >
              <div className="bg-violet-500/10 w-10 h-10 rounded-lg flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-violet-400" />
              </div>
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-zinc-400">{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="bg-gradient-to-r from-violet-900/50 to-blue-900/50 border border-violet-500/30 rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Land Your Dream Job?</h2>
          <p className="text-zinc-400 mb-8">Join thousands of engineers who cracked FAANG with InterviewAI.</p>
          <Link href="/register">
            <Button size="lg" className="bg-violet-600 hover:bg-violet-700 text-base px-10">
              Start Free Today <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-zinc-800 py-8 text-center text-sm text-zinc-500">
        © 2025 InterviewAI. Built for engineers, by engineers.
      </footer>
    </div>
  );
}
