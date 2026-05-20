"use client";

export default function LinkOverlay({ link, scale, renderedPageHeight, isSelected, onClick }) {
  const { rect, xref, new_url } = link;

  // Core coordinate conversions
  // Scaling the bottom-left coordinate system to the top-left browser DOM system
  const width = (rect.x1 - rect.x0) * scale;
  const height = (rect.y1 - rect.y0) * scale;
  const left = rect.x0 * scale;
  const top = renderedPageHeight - (rect.y1 * scale);

  const handleOverlayClick = (e) => {
    e.stopPropagation();
    onClick(xref);
  };

  // Define strict styling based on isSelected state
  const baseStyles = "absolute cursor-pointer transition-colors duration-200 pointer-events-auto";
  const inactiveStyles = "bg-[rgba(100,100,100,0.2)] border-2 border-gray-500";
  const activeStyles = "bg-[rgba(0,120,255,0.25)] border-2 border-[#0070f3] z-10 shadow-lg";

  return (
    <div
      onClick={handleOverlayClick}
      className={`${baseStyles} ${isSelected ? activeStyles : inactiveStyles}`}
      style={{
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`,
        height: `${height}px`,
      }}
      title={new_url}
    >
      {/* Optional: A tiny indicator for selection state */}
      {isSelected && (
        <div className="absolute -top-3 -right-3 w-4 h-4 bg-[#0070f3] rounded-full border border-white" />
      )}
    </div>
  );
}