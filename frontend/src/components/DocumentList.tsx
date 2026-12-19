"use client"

import { useEffect, useState } from 'react';
import { Trash2, AlertCircle, Loader2, FileText, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DocumentInfo {
  filename: string;
  total_pages: number;
}

export default function DocumentList({ refreshTrigger }: { refreshTrigger: number }) {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${apiUrl}/documents`);
      
      if (!res.ok) throw new Error('Failed to fetch documents');
      
      const data = await res.json();
      setDocuments(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'An error occurred while fetching documents.');
      } else {
        setError('An error occurred while fetching documents.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [refreshTrigger]);

  const handleDelete = async (filename: string) => {
    if (!confirm(`Are you sure you want to delete ${filename}?`)) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${apiUrl}/documents/${encodeURIComponent(filename)}`, {
        method: 'DELETE',
      });
      
      if (!res.ok) throw new Error('Failed to delete document');
      
      fetchDocuments();
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message || 'Error deleting document');
      } else {
        alert('Error deleting document');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" strokeWidth={1.5} />
        <p className="text-gray-500 font-medium tracking-wide">Fetching indexed documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" strokeWidth={1.5} />
        <p className="text-sm font-medium text-red-700">{error}</p>
      </div>
    );
  }

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 bg-white rounded-3xl border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.03)] text-center">
        <div className="w-20 h-20 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mb-6">
          <Search className="w-8 h-8 text-gray-400" strokeWidth={1.5} />
        </div>
        <h3 className="text-2xl font-sans font-bold text-gray-900 mb-2">No Documents Found</h3>
        <p className="text-gray-500 text-sm max-w-sm leading-relaxed">
          Upload your first legal document to begin analyzing and chatting with LEXORA.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {documents.map((doc, idx) => (
          <motion.div 
            key={doc.filename}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
            transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="group relative flex items-center justify-between p-5 bg-white border border-gray-200 hover:border-blue-200 rounded-2xl transition-all duration-300 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]"
          >
            <div className="flex items-start gap-5 overflow-hidden">
              <div className="mt-1 w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 border border-gray-100 group-hover:scale-110 group-hover:bg-blue-50 transition-all duration-500">
                <FileText className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" strokeWidth={1.5} />
              </div>
              
              <div className="flex flex-col truncate pt-1">
                <span className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-300" title={doc.filename}>
                  {doc.filename}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-400 mt-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                  {doc.total_pages} chunks indexed
                </span>
              </div>
            </div>

            <button
              onClick={() => handleDelete(doc.filename)}
              className="p-3 ml-4 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all duration-300 opacity-0 group-hover:opacity-100 active:scale-95"
              title="Delete Document"
            >
              <Trash2 className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
