import type { Metadata } from 'next';
import { Cormorant_Garamond } from 'next/font/google';
import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import Sidebar from '@/components/Sidebar';

const cormorant = Cormorant_Garamond({ 
  subsets: ['latin'], 
  weight: ['400', '500', '600', '700'], 
  style: ['normal', 'italic'], 
  variable: '--font-serif' 
});

export const metadata: Metadata = {
  title: 'LEXORA - Legal & Compliance Assistant',
  description: 'AI-powered Legal & Compliance application built with Llama 3 and Supabase',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider afterSignOutUrl="/">
      <html lang="en" className="h-full">
        <body className={`font-sans ${cormorant.variable} flex h-full h-screen overflow-hidden bg-[#fafafa] text-[#0f172a] selection:bg-blue-100 selection:text-blue-900`}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50/50 via-white to-stone-50/30 -z-10 pointer-events-none" />
          <Sidebar />
          <main className="flex-1 h-full relative overflow-hidden flex flex-col pt-6 md:pt-0">
            {children}
          </main>
        </body>
      </html>
    </ClerkProvider>
  );
}
