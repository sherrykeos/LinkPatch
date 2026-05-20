"use client";

import { useState, useRef, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import LinkOverlay from "./LinkOverlay";

// Configure PDF.js worker using unpkg CDN (avoids Next.js build configuration issues)
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function PdfPreview({ file, links, selectedXref, onSelectLink }) {
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [originalSize, setOriginalSize] = useState({ w: 0, h: 0 });

  // Setup ResizeObserver to keep overlays properly aligned during window resizes
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        setContainerWidth(entries[0].contentRect.width);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const onPageLoadSuccess = (page) => {
    setOriginalSize({ w: page.originalWidth, h: page.originalHeight });
  };

  // Calculate exact scale factor for our coordinate math
  const scale = containerWidth && originalSize.w ? containerWidth / originalSize.w : 1;
  const renderedPageHeight = originalSize.h * scale;

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden border border-gray-200 bg-gray-50 flex-grow">
      {containerWidth > 0 && (
        <Document file={file} loading={<div className="p-4 text-gray-500">Loading PDF...</div>}>
          <Page
            pageNumber={1}
            width={containerWidth}
            onLoadSuccess={onPageLoadSuccess}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="shadow-sm"
          />
        </Document>
      )}

      {/* Render Overlays on top of the PDF */}
      {originalSize.w > 0 && containerWidth > 0 && (
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          {links.map((link) => (
            <LinkOverlay
              key={link.xref}
              link={link}
              scale={scale}
              renderedPageHeight={renderedPageHeight}
              isSelected={selectedXref === link.xref}
              onClick={onSelectLink}
            />
          ))}
        </div>
      )}
    </div>
  );
}