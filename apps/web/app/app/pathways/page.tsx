"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCreatePathway, useDeletePathway, usePathways, useRetryPathway } from "@/hooks/usePathways";
import { PathwayStatusBadge } from "@/components/pathways/PathwayStatusBadge";
import { AsyncActionContent } from "@/components/ui/AsyncActionContent";
import { BorderBeam, CountUp, Reveal } from "@/components/ui/effects";
import { ShimmerRows } from "@/components/ui/Shimmer";
import { SpotlightCard } from "@/components/ui/Spotlight";
import { Toast } from "@/components/ui/Toast";

const DEPTHS = [
  { value: "beginner", label: "Beginner — start from foundations" },
  { value: "intermediate", label: "Intermediate — assume some background" },
  { value: "advanced", label: "Advanced — go deep, fast" },
] as const;

export default function PathwaysPage() {
  const [topic, setTopic] = useState("");
  const [depth, setDepth] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [retrySuccessId, setRetrySuccessId] = useState<string | null>(null);
  const [createSuccess, setCreateSuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const create = useCreatePathway();
  const remove = useDeletePathway();
  const retry = useRetryPathway();
  const pathways = usePathways();
  const dismissToast = useCallback(() => setToast(null), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (topic.trim().length < 3) return;
    try {
      await create.mutateAsync({ topic: topic.trim(), target_depth: depth });
      setTopic("");
      setCreateSuccess(true);
      setToast({ message: "Your route is being charted.", tone: "success" });
      window.setTimeout(() => setCreateSuccess(false), 1_200);
    } catch {
      setToast({ message: "Couldn’t start that route. Try again.", tone: "error" });
    }
  }

  async function deletePathway(id: string, title: string) {
    if (!window.confirm(`Delete "${title}"? Concepts only in this pathway will be removed from your Brain; shared concepts will stay.`)) return;
    setRemovingId(id);
    try {
      await remove.mutateAsync(id);
      setToast({ message: "Pathway removed from the atlas.", tone: "success" });
    } catch {
      setRemovingId(null);
      setToast({ message: "Couldn’t delete that pathway. Try again.", tone: "error" });
    }
  }

  async function retryPathway(id: string) {
    try {
      await retry.mutateAsync(id);
      setRetrySuccessId(id);
      setToast({ message: "Generation restarted.", tone: "success" });
      window.setTimeout(() => setRetrySuccessId(null), 1_200);
    } catch {
      setToast({ message: "Couldn’t restart generation. Try again.", tone: "error" });
    }
  }

  const list = pathways.data ?? [];
  const totalConcepts = list.reduce((sum, p) => sum + p.concept_count, 0);
  const readyCount = list.filter((p) => p.status === "READY").length;

  return (
    <div className="relative h-screen overflow-y-auto">
      <div className="relative mx-auto max-w-3xl p-4 sm:p-6 lg:p-14">
        <Reveal>
          <header className="mb-10 text-center">
            <p className="eyebrow mb-4 flex items-center justify-center gap-3">
              <span aria-hidden className="inline-block h-px w-8 bg-[var(--accent)]" />
              Route atlas
              <span aria-hidden className="inline-block h-px w-8 bg-[var(--accent)]" />
            </p>
            <h1 className="atlas-title text-4xl leading-tight">Routes through what you want to understand.</h1>
            {list.length > 0 && (
              <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
                <CountUp value={list.length} /> charted · <CountUp value={readyCount} /> ready · <CountUp value={totalConcepts} /> concepts surveyed
              </p>
            )}
          </header>
        </Reveal>

        <Reveal delay={0.08}>
          <SpotlightCard>
            <form onSubmit={submit} className="space-y-4 p-6">
              <label htmlFor="topic" className="eyebrow block">What do you want to master?</label>
              <input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Learn category theory · Understand diffusion models"
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-3 text-sm outline-none placeholder:text-[var(--text-muted)] focus:border-[var(--accent)]"
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <select
                  value={depth}
                  onChange={(e) => setDepth(e.target.value as "beginner" | "intermediate" | "advanced")}
                  aria-label="Target depth"
                  className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                >
                  {DEPTHS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                </select>
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  disabled={(topic.trim().length < 3 && !createSuccess) || create.isPending}
                  className="btn-brass flex min-w-36 items-center justify-center rounded-md px-6 py-2.5 text-sm font-semibold disabled:opacity-50"
                >
                  <AsyncActionContent
                    pending={create.isPending}
                    success={createSuccess}
                    pendingLabel="Charting route…"
                    successLabel="Route charted"
                  >
                    Chart a route
                  </AsyncActionContent>
                </motion.button>
              </div>
              {create.isError && <p role="alert" className="text-sm text-[var(--danger)]">{(create.error as Error).message}</p>}
            </form>
          </SpotlightCard>
        </Reveal>

        <div className="mt-8">
          <AnimatePresence initial={false} mode="wait">
            {pathways.isPending ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <ShimmerRows rows={2} rowClassName="h-20" />
              </motion.div>
            ) : list.length === 0 ? (
              <motion.p
                key="empty"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="rounded-xl border border-dashed border-[var(--border-subtle)] p-8 text-center text-sm text-[var(--text-secondary)]"
              >
                No routes charted yet — the atlas is waiting for its first entry.
              </motion.p>
            ) : (
              <motion.div key="list" layout className="space-y-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {list.map((p, i) => removingId !== p.id && (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -24, height: 0, marginBottom: 0, overflow: "hidden" }}
                      transition={{ duration: 0.28, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <SpotlightCard className={p.status === "FAILED" ? "border-[rgba(207,102,121,0.35)]" : undefined}>
                        {p.status === "GENERATING" && <BorderBeam size={90} duration={8} />}
                        {p.status === "FAILED" && (
                          <motion.div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 rounded-[inherit] border border-[var(--danger)]"
                            initial={{ opacity: 0.7, x: -3, boxShadow: "0 0 24px rgba(207,102,121,0.28)" }}
                            animate={{ opacity: 0, x: 0, boxShadow: "0 0 0 rgba(207,102,121,0)" }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                          />
                        )}
                        <div className="flex items-center justify-between gap-4 p-5">
                          <Link href={`/app/pathways/${p.id}`} className="min-w-0 flex-1">
                            <h3 className="atlas-title text-lg transition-colors duration-[var(--duration-fast)] group-hover:text-[var(--accent)]">{p.title}</h3>
                            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                              {p.status === "GENERATING"
                                ? "Decomposing topic · mapping prerequisites"
                                : <><CountUp value={p.concept_count} /> concepts · <CountUp value={p.section_count} /> sections · {p.target_depth}</>}
                            </p>
                          </Link>
                          <div className="flex shrink-0 items-center gap-2">
                            {p.status === "FAILED" && (
                              <motion.button
                                type="button"
                                initial={{ opacity: 0, y: -3 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.35, duration: 0.2 }}
                                onClick={() => void retryPathway(p.id)}
                                disabled={retry.isPending}
                                className="rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--danger)] transition-colors hover:bg-[rgba(207,102,121,0.12)] disabled:opacity-50"
                              >
                                <AsyncActionContent pending={retry.isPending} success={retrySuccessId === p.id} pendingLabel="Retrying" successLabel="Restarted">
                                  Retry
                                </AsyncActionContent>
                              </motion.button>
                            )}
                            <PathwayStatusBadge status={p.status} />
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.92 }}
                              onClick={() => void deletePathway(p.id, p.title)}
                              disabled={remove.isPending}
                              aria-label={`Delete pathway ${p.title}`}
                              title="Delete pathway"
                              className="rounded-md p-2 text-[var(--text-muted)] transition-colors duration-[var(--duration-fast)] hover:bg-[rgba(207,102,121,0.12)] hover:text-[var(--danger)] disabled:opacity-50"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden />
                            </motion.button>
                          </div>
                        </div>
                      </SpotlightCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {toast && <Toast key={toast.message} message={toast.message} tone={toast.tone} onDismiss={dismissToast} />}
      </AnimatePresence>
    </div>
  );
}
