"use client"

import { useUser } from '@clerk/nextjs';
import Chat from '@/components/Chat';
import Landing from '@/components/Landing';

export default function Home() {
  const { isSignedIn, isLoaded } = useUser();

  if (!isLoaded) {
    return (
      <div className="flex-1 h-full w-full bg-white flex items-center justify-center">
        {/* Simple loader while checking session */}
        <div className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-100 animate-pulse flex items-center justify-center">
          <div className="w-3 h-3 bg-gray-400 rounded-full animate-bounce" />
        </div>
      </div>
    );
  }

  if (isSignedIn) {
    return (
      <div className="flex-1 h-full w-full relative flex flex-col">
        {/* Mobile Header Dashboard only shows if signed in */}
        <div className="md:hidden px-6 py-4 bg-white/80 backdrop-blur-xl border-b border-gray-100 flex items-center justify-between shadow-sm z-50">
          <h1 className="text-3xl font-sans font-bold text-gray-900 drop-shadow-sm">
            LEXORA
          </h1>
        </div>
        <Chat />
      </div>
    );
  }

  // Not signed in -> Show Landing page
  return <Landing />;
}
