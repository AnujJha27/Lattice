"use client";

import { Check, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export function AsyncActionContent({
  pending,
  success,
  pendingLabel,
  successLabel,
  children,
}: {
  pending: boolean;
  success: boolean;
  pendingLabel: string;
  successLabel: string;
  children: React.ReactNode;
}) {
  const state = pending ? "pending" : success ? "success" : "idle";

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={state}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.16 }}
        className="inline-flex items-center gap-2"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {success && <Check className="h-4 w-4" aria-hidden />}
        {pending ? pendingLabel : success ? successLabel : children}
      </motion.span>
    </AnimatePresence>
  );
}
