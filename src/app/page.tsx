"use client";

import dynamic from "next/dynamic";
import type React from "react";
import { useState } from "react";
import Header from "../components/Header";
import LinksTable from "../components/LinksTable";
import Loader from "../components/Loader";
import UploadSection from "../components/UploadSection";
import API from "../services/api";

const PdfPreview = dynamic(() => import("../components/PdfPreview"), {
  ssr: false,
});

export interface PdfLink {
  xref: number;
  url: string;
  new_url: string;
  page: number;
  rect: { x0: number; y0: number; x1: number; y1: number };
}

interface ExtractedPdfLink extends Omit<PdfLink, "new_url"> {
  new_url?: string;
}

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);

  const [links, setLinks] = useState<PdfLink[]>([]);

  const [loading, setLoading] = useState(false);

  const [selectedXref, setSelectedXref] = useState<number | null>(null);

  // =========================
  // HANDLE FILE
  // =========================

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setLinks([]);
      setSelectedXref(null);
    }
  };

  const handleClearFile = () => {
    setFile(null);
    setLinks([]);
    setSelectedXref(null);
  };

  // =========================
  // EXTRACT LINKS
  // =========================

  const handleExtractLinks = async () => {
    if (!file) {
      alert("Please upload a PDF");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("file", file);

      const response = await API.post("/pdf/extract-links", formData);

      const extractedLinks = response.data.links.map(
        (link: ExtractedPdfLink) => ({
          ...link,
          new_url: link.url,
        }),
      );

      setLinks(extractedLinks);
    } catch (error) {
      console.error(error);

      alert("Failed to extract links");
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // HANDLE LINK EDIT
  // =========================

  const handleLinkChange = (index: number, value: string) => {
    const updatedLinks = [...links];

    updatedLinks[index].new_url = value;

    setLinks(updatedLinks);
  };

  // =========================
  // EXPORT UPDATED PDF
  // =========================

  const handleExport = async () => {
    if (!file) {
      alert("Please upload a PDF");
      return;
    }

    try {
      setLoading(true);

      const updates = links.map((link) => ({
        xref: link.xref,
        new_url: link.new_url,
      }));

      const formData = new FormData();

      formData.append("file", file);

      formData.append("updates", JSON.stringify(updates));

      const response = await API.post("/pdf/update-links", formData, {
        responseType: "blob",
      });

      // Download PDF
      const blob = new Blob([response.data], { type: "application/pdf" });

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download = "updated.pdf";

      document.body.appendChild(a);

      a.click();

      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);

      alert("Failed to export PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <Header />

        <UploadSection
          onFileChange={handleFileChange}
          onClearFile={handleClearFile}
          onExtract={handleExtractLinks}
          loading={loading}
          selectedFileName={file?.name ?? null}
        />

        {loading && <Loader />}

        {links.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
            {/* Left side: Links Table */}
            <div>
              <LinksTable
                links={links}
                onLinkChange={handleLinkChange}
                selectedXref={selectedXref}
                onRowClick={setSelectedXref}
              />
              <button
                type="button"
                onClick={handleExport}
                className="mt-6 w-full bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 transition"
              >
                Export Updated PDF
              </button>
            </div>

            {/* Right side: PDF Preview */}
            <div className="bg-white p-4 shadow rounded border flex flex-col">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">
                PDF Preview (Page 1)
              </h2>
              <PdfPreview
                file={file}
                links={links}
                selectedXref={selectedXref}
                onSelectLink={setSelectedXref}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
