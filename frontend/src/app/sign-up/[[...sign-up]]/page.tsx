import { SignUp } from "@clerk/nextjs";
import { Scale } from "lucide-react";

export default function Page() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#fafafa] relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50/50 via-white to-stone-50/30 -z-10 pointer-events-none" />
      
      <div className="mb-10 flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-[2rem] bg-gray-900 flex items-center justify-center shadow-xl">
          <Scale className="text-white w-8 h-8" strokeWidth={1.5} />
        </div>
        <h1 className="text-4xl font-sans font-bold text-gray-900 tracking-tight">
          LEXORA
        </h1>
      </div>

      <SignUp 
        appearance={{
          elements: {
            formButtonPrimary: 'bg-gray-900 hover:bg-black text-white text-sm font-bold py-3 rounded-2xl shadow-xl transition-all duration-300',
            card: 'shadow-2xl shadow-gray-200/50 border border-gray-100 rounded-[2.5rem] bg-white/80 backdrop-blur-xl',
            headerTitle: 'text-2xl font-sans font-bold text-gray-900',
            headerSubtitle: 'text-sm text-gray-500 font-medium',
            socialButtonsBlockButton: 'rounded-2xl border border-gray-100 bg-white hover:bg-gray-50 transition-all duration-300',
            socialButtonsBlockButtonText: 'font-bold text-gray-700',
            formFieldInput: 'rounded-xl border border-gray-100 bg-white/50 focus:ring-4 focus:ring-blue-500/10 focus:border-blue-400 transition-all duration-300',
            footerActionLink: 'text-blue-600 hover:text-blue-700 font-bold',
            identityPreviewText: 'font-semibold',
            userButtonPopoverCard: 'rounded-3xl shadow-2xl border border-gray-100'
          }
        }}
      />
    </div>
  );
}
