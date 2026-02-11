"use client";

import { motion } from "framer-motion";
import { JUDGES } from "@/constants/judges";

interface AnalyzingScreenProps {
  currentJudgeIndex: number;
  progress: number; // 0-100
}

export default function AnalyzingScreen({
  currentJudgeIndex,
  progress,
}: AnalyzingScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center max-w-md"
      >
        <p className="text-xs tracking-[0.3em] uppercase text-neutral-400 mb-12">
          분석 중
        </p>

        {/* Judge avatars */}
        <div className="flex justify-center gap-6 mb-12">
          {JUDGES.map((judge, i) => (
            <motion.div
              key={judge.id}
              animate={{
                scale: i === currentJudgeIndex ? 1.3 : 0.9,
                opacity: i <= currentJudgeIndex ? 1 : 0.3,
              }}
              transition={{ duration: 0.4 }}
              className="text-center"
            >
              <div className="text-2xl mb-1">{judge.avatar}</div>
              <p className="text-[10px] text-neutral-500">{judge.name}</p>
            </motion.div>
          ))}
        </div>

        {/* Current judge message */}
        <motion.p
          key={currentJudgeIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-neutral-600 mb-8"
        >
          {currentJudgeIndex < JUDGES.length
            ? `${JUDGES[currentJudgeIndex].name}이(가) 평가 중...`
            : "최종 결과를 정리하고 있습니다..."}
        </motion.p>

        {/* Progress bar */}
        <div className="w-full h-[2px] bg-neutral-200 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-black"
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>

        <p className="text-xs text-neutral-400 mt-3">{Math.round(progress)}%</p>
      </motion.div>
    </div>
  );
}
