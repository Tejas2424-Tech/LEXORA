"use client"

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Zap, Database, Scale, Gavel, BookOpen, Landmark } from 'lucide-react';
import { SignInButton } from '@clerk/nextjs';

const FloatingIcon = ({ children, delay, x, y }: { children: React.ReactNode, delay: number, x: string, y: string }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ 
      opacity: [0.05, 0.15, 0.05],
      y: ['0%', '10%', '0%'],
      x: ['0%', '5%', '0%'],
      rotate: [0, 5, 0]
    }}
    transition={{ 
      duration: 12, 
      repeat: Infinity, 
      delay, 
      ease: "easeInOut" 
    }}
    className="absolute pointer-events-none text-gray-900"
    style={{ left: x, top: y }}
  >
    {children}
  </motion.div>
);

export default function Landing() {
  return (
    <div className="flex-1 w-full overflow-y-auto scrollbar-hide bg-[#fafafa] relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50/50 via-white to-stone-50/30 -z-10 pointer-events-none" />

      {/* Floating Legal Elements */}
      <FloatingIcon x="10%" y="20%" delay={0}><Scale size={48} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="85%" y="15%" delay={2}><Gavel size={64} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="75%" y="70%" delay={4}><BookOpen size={56} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="15%" y="80%" delay={6}><Landmark size={80} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="50%" y="10%" delay={1}><Scale size={32} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="40%" y="85%" delay={3}><Gavel size={38} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="90%" y="50%" delay={5}><Landmark size={42} strokeWidth={0.5} /></FloatingIcon>
      <FloatingIcon x="5%" y="45%" delay={7}><BookOpen size={30} strokeWidth={0.5} /></FloatingIcon>

      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="mx-auto max-w-4xl py-32 sm:py-48 lg:py-40">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="flex justify-center mb-10">
              <div className="w-20 h-20 rounded-[2rem] bg-gray-900 flex items-center justify-center shadow-2xl shadow-gray-300">
                <Scale className="text-white w-10 h-10" />
              </div>
            </div>
            
            <h1 className="text-6xl sm:text-7xl font-sans font-bold tracking-tight text-gray-900 mb-8">
              LEXORA
            </h1>
            
            <p className="text-xl font-medium leading-relaxed text-gray-500 max-w-2xl mx-auto mb-12">
              The next-generation Legal & Compliance Intelligence platform. 
              Transform your dense legal documents into actionable, searchable, and conversational knowledge.
            </p>
            
            <div className="flex items-center justify-center gap-x-6">
              <SignInButton mode="modal">
                <button className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-bold shadow-xl hover:bg-black hover:scale-105 transition-all duration-300 flex items-center gap-2">
                  Launch Platform <ArrowRight className="w-5 h-5" />
                </button>
              </SignInButton>
              <Link href="/documents" className="text-sm font-bold leading-6 text-gray-900 border-b-2 border-transparent hover:border-gray-900 transition-all duration-300">
                Data Sovereignty <span aria-hidden="true">→</span>
              </Link>
            </div>
          </motion.div>

          {/* Features */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-32 grid grid-cols-1 gap-8 sm:grid-cols-3"
          >
            <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-500 group">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Compliance First</h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">Built with rigorous legal standards to ensure 100% factual accuracy.</p>
            </div>

            <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-500 group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Database className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Private RAG</h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">Your documents stay in your private Supabase vector store.</p>
            </div>

            <div className="p-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-500 group">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Instant Insight</h3>
              <p className="text-sm text-gray-500 leading-relaxed font-medium">Lightning-fast semantic search with ultra-low latency Llama 3.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
