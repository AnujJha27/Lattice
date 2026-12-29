"use client";

import { useEffect } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import { motion } from "motion/react";

export function Toast({
  message,
  tone,
  onDismiss,
}: {
  message: string;
  tone: "success" | "error";
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 3_800);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  const success = tone === "success";
  return (
    <motion.div
      role={success ? "status" : "alert"}
      initial={{ opacity: 0, y: -14, x: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, x: 18, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-4 top-4 z-50 flex max-w-sm items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-overlay)] px-3.5 py-3 text-xs shadow-[var(--shadow-lg)]"
    >
      {success ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" aria-hidden />
      ) : (
        <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden />
      )}
      <span className="text-[var(--text-primary)]">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 rounded p-0.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
      >
        <X className="h-3.5 w-3.5" aria-hidden />
      </button>
    </motion.div>
  );
}
