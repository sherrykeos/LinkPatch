import type React from "react";
import { useRef } from "react";

interface UploadSectionProps {
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearFile: () => void;
  onExtract: () => void;
  loading: boolean;
  selectedFileName?: string | null;
}

export default function UploadSection({
  onFileChange,
  onClearFile,
  onExtract,
  loading,
  selectedFileName,
}: UploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    onClearFile();
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          onChange={onFileChange}
          className="min-w-0 flex-1"
        />

        {selectedFileName && (
          <button
            type="button"
            onClick={handleClearFile}
            disabled={loading}
            aria-label="Remove selected PDF"
            title="Remove selected PDF"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded border border-red-200 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
              <path d="M10 11v5" />
              <path d="M14 11v5" />
            </svg>
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onExtract}
        disabled={loading || !selectedFileName}
        className="bg-black text-white px-4 py-2 rounded disabled:cursor-not-allowed disabled:opacity-50"
      >
        Extract Links
      </button>
    </div>
  );
}
