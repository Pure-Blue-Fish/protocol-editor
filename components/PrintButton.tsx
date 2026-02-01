// ABOUTME: Print button component for PDF export
// ABOUTME: Client component that triggers browser print dialog

"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="print-btn px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
    >
      🖨️ הדפס
    </button>
  );
}
