"use client";

import { motion } from "framer-motion";
import { StyleProfile as StyleProfileType } from "@/lib/types";

interface StyleProfileProps {
  profile: StyleProfileType;
}

export default function StyleProfile({ profile }: StyleProfileProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-12 px-6"
    >
      <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-8 text-center">
        스타일 분석
      </p>

      <div className="max-w-2xl mx-auto">
        {/* Primary style */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="text-2xl font-light">{profile.primaryStyle}</span>
            <span className="text-neutral-300">×</span>
            <span className="text-lg font-light text-neutral-500">
              {profile.secondaryStyle}
            </span>
          </div>
          <p className="text-sm text-neutral-500 leading-relaxed max-w-lg mx-auto">
            {profile.styleDescription}
          </p>
        </div>

        {/* Overall impression */}
        <div className="border border-neutral-200 p-6 mb-8 text-center">
          <p className="text-xs text-neutral-400 mb-2">전체 인상</p>
          <p className="text-sm text-neutral-700 italic">
            &ldquo;{profile.overallImpression}&rdquo;
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Recommended looks */}
          <div>
            <p className="text-xs text-neutral-400 mb-3">추천 룩</p>
            <div className="space-y-2">
              {profile.recommendedLooks.map((look, i) => (
                <div
                  key={i}
                  className="text-sm text-neutral-700 border-l-2 border-black pl-3 py-1"
                >
                  {look}
                </div>
              ))}
            </div>
          </div>

          {/* Avoid styles */}
          <div>
            <p className="text-xs text-neutral-400 mb-3">피해야 할 스타일</p>
            <div className="space-y-2">
              {profile.avoidStyles.map((style, i) => (
                <div
                  key={i}
                  className="text-sm text-neutral-500 border-l-2 border-neutral-200 pl-3 py-1"
                >
                  {style}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Color palette */}
        {profile.colorPalette.length > 0 && (
          <div className="mt-8">
            <p className="text-xs text-neutral-400 mb-3">추천 컬러 팔레트</p>
            <div className="flex flex-wrap gap-2">
              {profile.colorPalette.map((color, i) => (
                <span
                  key={i}
                  className="text-xs px-3 py-1.5 border border-neutral-200 text-neutral-600"
                >
                  {color}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
