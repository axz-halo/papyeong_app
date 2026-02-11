"use client";

import { motion } from "framer-motion";
import { JudgeFeedback } from "@/lib/types";
import { getGradeBgClass } from "@/lib/grading";

interface JudgePanelProps {
  feedbacks: JudgeFeedback[];
}

export default function JudgePanel({ feedbacks }: JudgePanelProps) {
  return (
    <div className="py-12 px-6">
      <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-8 text-center">
        심사위원 피드백
      </p>

      <div className="max-w-3xl mx-auto space-y-6">
        {feedbacks.map((fb, i) => (
          <motion.div
            key={fb.judgeId}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            className="border border-neutral-200 p-6"
          >
            {/* Judge header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{fb.judgeAvatar}</span>
                <div>
                  <p className="text-sm font-medium">{fb.judgeName}</p>
                  <p className="text-xs text-neutral-400">{fb.judgeRole}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-light tabular-nums">
                  {fb.score}점
                </span>
                <span
                  className={`text-xs px-2 py-1 rounded-sm ${getGradeBgClass(fb.grade)}`}
                >
                  {fb.grade}
                </span>
              </div>
            </div>

            {/* Comment */}
            <p className="text-sm text-neutral-700 leading-relaxed mb-4">
              &ldquo;{fb.comment}&rdquo;
            </p>

            {/* Strengths & Weaknesses */}
            <div className="grid md:grid-cols-2 gap-4">
              {fb.strengths.length > 0 && (
                <div>
                  <p className="text-xs text-neutral-400 mb-2">잘한 점</p>
                  <ul className="space-y-1">
                    {fb.strengths.map((s, j) => (
                      <li
                        key={j}
                        className="text-xs text-neutral-600 flex gap-1.5"
                      >
                        <span className="text-neutral-300">+</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {fb.weaknesses.length > 0 && (
                <div>
                  <p className="text-xs text-neutral-400 mb-2">개선할 점</p>
                  <ul className="space-y-1">
                    {fb.weaknesses.map((w, j) => (
                      <li
                        key={j}
                        className="text-xs text-neutral-600 flex gap-1.5"
                      >
                        <span className="text-red-300">−</span>
                        {w}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
