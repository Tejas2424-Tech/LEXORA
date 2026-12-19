"use client"

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, File, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export default function FileUpload({ onSuccess }: { onSuccess: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    if (file.type !== 'application/pdf') {
      setError('Only PDF files are supported.');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${apiUrl}/documents/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || 'Failed to upload document');
      }

      const data = await res.json();
      setSuccess(`Successfully uploaded and indexed ${data.chunks} chunks from ${file.name}`);
      onSuccess();
    } catch (err: unknown) {
      console.error(err);
      if (err instanceof Error) {
        setError(err.message || 'An error occurred during upload.');
      } else {
        setError('An error occurred during upload.');
      }
    } finally {
      setUploading(false);
    }
  }, [onSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`relative group h-64 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-6 text-center transition-all duration-300 cursor-pointer overflow-hidden ${
          isDragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-200 bg-white hover:bg-gray-50/50 hover:border-gray-300 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
        }`}
      >
        <input {...getInputProps()} />
        
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 via-blue-50/0 to-blue-50 opacity-0 group-hover:opacity-100 transition-opacity" />

        {uploading ? (
          <div className="flex flex-col items-center gap-5 text-blue-600">
            <Loader2 className="w-12 h-12 animate-spin" strokeWidth={1.5} />
            <p className="font-medium animate-pulse tracking-wide">Synthesizing document intelligence...</p>
          </div>
        ) : (
          <>
            <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all duration-500 shadow-sm ${isDragActive ? 'bg-blue-100 scale-110' : 'bg-gray-50 border border-gray-100 group-hover:scale-110 group-hover:bg-white group-hover:shadow-md'}`}>
              <UploadCloud className={`w-8 h-8 ${isDragActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} strokeWidth={1.5} />
            </div>
            <p className="text-2xl font-sans font-bold text-gray-800 mb-2">
              {isDragActive ? "Drop your secure PDF..." : "Drop your documents here"}
            </p>
            <p className="text-sm font-medium text-gray-400">
              or click anywhere to browse your files
            </p>
            <div className="mt-6 px-4 py-1.5 bg-gray-50 rounded-full text-xs font-semibold tracking-wider uppercase text-gray-400 border border-gray-100 group-hover:bg-white">
              Only .pdf supported
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="mt-5 p-4 rounded-2xl bg-red-50 border border-red-100 flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="text-sm font-medium text-red-700">{error}</p>
        </div>
      )}

      {success && (
        <div className="mt-5 p-4 rounded-2xl bg-teal-50 border border-teal-100 flex items-start gap-3 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="text-sm font-medium text-teal-800">{success}</p>
        </div>
      )}
    </div>
  );
}
