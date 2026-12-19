"use client"

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, FileText, Scale, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { UserButton, useUser } from '@clerk/nextjs';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, isSignedIn, isLoaded } = useUser();

  if (!isLoaded || !isSignedIn) return null;

  const navLinks = [
    {
      name: 'Chat Assistant',
      href: '/',
      icon: MessageSquare
    },
    {
      name: 'Documents',
      href: '/documents',
      icon: FileText
    },
    {
      name: 'Intelligence Engine',
      href: '/intelligence',
      icon: Zap
    }
  ];

  return (
    <motion.div 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="h-full w-72 bg-white/80 border-r border-[#e2e8f0] flex flex-col pt-8 z-10 hidden md:flex backdrop-blur-xl shadow-[4px_0_24px_rgba(0,0,0,0.02)]"
    >
      {/* Brand logo */}
      <div className="px-8 mb-10 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-gray-900 to-gray-700 flex items-center justify-center shadow-lg shadow-gray-200">
          <Scale className="text-white w-6 h-6" strokeWidth={1.5} />
        </div>
        <h1 className="text-4xl font-sans font-bold tracking-tight text-gray-900 drop-shadow-sm">
          LEXORA
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-2">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.name}
              href={link.href}
              className={`relative flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-500 group overflow-hidden ${
                isActive
                  ? 'text-gray-900 border border-gray-100 shadow-sm bg-white'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-white/50 border border-transparent'
              }`}
            >
              {isActive && (
                <motion.div 
                  layoutId="active-nav-bg"
                  className="absolute inset-0 bg-gradient-to-r from-gray-50 to-white -z-10"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className={`w-5 h-5 transition-all duration-500 ${isActive ? 'text-gray-900 scale-110' : 'group-hover:text-gray-900 group-hover:scale-110'}`} strokeWidth={isActive ? 2 : 1.5} />
              <span className={`font-medium tracking-wide ${isActive ? 'font-semibold' : ''}`}>{link.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom info */}
      <div className="mt-auto p-4 border-t border-gray-100 bg-gray-50/30">
        <div className="flex items-center gap-3 px-2 py-3">
          <UserButton 
            appearance={{
              elements: {
                avatarBox: "w-10 h-10 rounded-xl"
              }
            }}
          />
          <div className="flex flex-col truncate">
            <span className="text-sm font-semibold text-gray-900 truncate">
              {user?.firstName || 'User Account'}
            </span>
            <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
              Premium Plan
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 m-4 rounded-xl bg-gray-50/80 border border-gray-100 text-[10px] text-gray-400 text-center uppercase tracking-[0.2em] font-bold">
        LEXORA OS • V1.0
      </div>
    </motion.div>
  );
}
