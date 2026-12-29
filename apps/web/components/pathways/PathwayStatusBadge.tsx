import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export function PathwayStatusBadge({ status }: { status: string }) {
  const reducedMotion = useReducedMotion();
  const generating = status === "GENERATING";
  const failed = status === "FAILED";
  const label = generating ? "Charting" : failed ? "Failed" : "Ready";
  const tone = generating
    ? "bg-[var(--accent-muted)] text-[var(--accent)]"
    : failed
      ? "bg-[rgba(207,102,121,0.12)] text-[var(--danger)]"
      : "bg-[rgba(127,176,105,0.14)] text-[var(--success)]";

  return (
    <span className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide ${tone}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          className="inline-flex items-center gap-2"
        >
          {generating && (
            <span aria-hidden className="relative block h-1 w-10 overflow-hidden rounded-full bg-[rgba(201,169,97,0.18)]">
              <motion.span
                className="absolute inset-y-0 w-1/2 rounded-full bg-[var(--accent)]"
                animate={reducedMotion ? { x: "0%" } : { x: ["-100%", "220%"] }}
                transition={{ duration: 1.4, repeat: reducedMotion ? 0 : Infinity, ease: [0.45, 0, 0.55, 1] }}
              />
            </span>
          )}
          {label}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
