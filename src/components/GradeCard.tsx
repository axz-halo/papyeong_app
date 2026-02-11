"use client";

import { motion } from "framer-motion";
import { Grade } from "@/lib/types";
import { getGradeBgClass, getGradeDescription } from "@/lib/grading";

interface GradeCardProps {
  grade: Grade;
  score: number;
}

export default function GradeCard({ grade, score }: GradeCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center py-16 px-6"
    >
      <p className="text-xs tracking-[0.3em] uppercase text-neutral-400 mb-8">
        종합 결과
      </p>

      {/* Grade */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className={`inline-flex items-center justify-center w-32 h-32 rounded-full ${getGradeBgClass(grade)} mb-6`}
      >
        <span className="text-5xl font-bold tracking-tight">{grade}</span>
      </motion.div>

      {/* Score */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <p className="text-6xl font-extralight tabular-nums mb-2">
          {score}
          <span className="text-2xl text-neutral-400 ml-1">점</span>
        </p>
        <p className="text-sm text-neutral-500">{getGradeDescription(grade)}</p>
      </motion.div>
    </motion.div>
  );
}
