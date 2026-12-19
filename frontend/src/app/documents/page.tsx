"use client"

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import DocumentList from '@/components/DocumentList';
import { Database, FileUp, FolderOpen } from 'lucide-react';

export default function DocumentsPage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="flex-1 overflow-y-auto w-full mx-auto px-6 sm:px-12 py-10 space-y-10 scrollbar-hide absolute inset-0 pt-20 md:pt-14 z-0">
      
      <div className="flex items-center gap-5 mb-12 pb-8 border-b border-gray-100 relative">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-gray-900 to-gray-700 flex items-center justify-center shadow-lg shadow-gray-200">
          <Database className="w-6 h-6 text-white" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-4xl font-sans font-bold text-gray-900 tracking-tight drop-shadow-sm">Knowledge Base</h1>
          <p className="text-gray-500 mt-2 font-sans tracking-wide font-medium">Manage secure documents ingested into your AI vector store</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div className="space-y-6">
          <div className="flex items-center gap-3 text-2xl font-sans font-bold text-gray-900 border-b border-gray-100 pb-4">
            <div className="p-2 bg-blue-50 rounded-xl">
              <FileUp className="w-6 h-6 text-blue-600" />
            </div>
            <span>Upload New Document</span>
          </div>
          <FileUpload onSuccess={triggerRefresh} />
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-3 text-2xl font-sans font-bold text-gray-900 border-b border-gray-100 pb-4">
            <div className="p-2 bg-indigo-50 rounded-xl">
              <FolderOpen className="w-6 h-6 text-indigo-600" />
            </div>
            <span>Indexed Documents</span>
          </div>
          <DocumentList key={refreshTrigger} refreshTrigger={refreshTrigger} />
        </div>
      </div>
      
    </div>
  );
}
