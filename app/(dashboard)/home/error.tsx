"use client";

import { useEffect } from "react";

export default function ErrorComponent({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    
  }, [error]);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 12,
      padding: 24,
      backgroundColor: "#fff",
      border: "1px solid #e5e7eb",
      borderRadius: 8,
    }}>
      <h2 style={{ margin: 0 }}>Terjadi kesalahan pada halaman ini.</h2>
      <p style={{ color: "#6b7280" }}>{error.message || "Unknown error"}</p>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={() => reset()}
          style={{
            padding: "10px 16px",
            border: "none",
            backgroundColor: "#0e77a8",
            color: "#fff",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}


