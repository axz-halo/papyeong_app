"use client";

import { motion } from "framer-motion";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
} from "recharts";
import { CategoryScores, CATEGORY_LABELS } from "@/lib/types";

interface ScoreRadarChartProps {
  categoryScores: CategoryScores;
}

export default function ScoreRadarChart({
  categoryScores,
}: ScoreRadarChartProps) {
  const data = Object.entries(categoryScores).map(([key, value]) => ({
    category: CATEGORY_LABELS[key as keyof CategoryScores],
    score: value,
    fullMark: 100,
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="py-12 px-6"
    >
      <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-8 text-center">
        카테고리별 점수
      </p>

      <div className="max-w-lg mx-auto">
        <ResponsiveContainer width="100%" height={350}>
          <RadarChart data={data}>
            <PolarGrid stroke="#e5e5e5" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fontSize: 11, fill: "#888" }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={{ fontSize: 9, fill: "#bbb" }}
            />
            <Radar
              name="점수"
              dataKey="score"
              stroke="#000"
              fill="#000"
              fillOpacity={0.1}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Score bars */}
      <div className="max-w-lg mx-auto mt-6 space-y-3">
        {data.map((item) => (
          <div key={item.category} className="flex items-center gap-3">
            <span className="text-xs text-neutral-500 w-28 text-right shrink-0">
              {item.category}
            </span>
            <div className="flex-1 h-[3px] bg-neutral-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.score}%` }}
                transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                className="h-full bg-black rounded-full"
              />
            </div>
            <span className="text-xs font-medium tabular-nums w-8">
              {item.score}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
