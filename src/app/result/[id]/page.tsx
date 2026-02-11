"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { AnalysisResult } from "@/lib/types";
import GradeCard from "@/components/GradeCard";
import ScoreRadarChart from "@/components/ScoreRadarChart";
import JudgePanel from "@/components/JudgePanel";
import StyleProfile from "@/components/StyleProfile";
import ClothingItemCard from "@/components/ClothingItemCard";

export default function ResultPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResult = async () => {
      // First try sessionStorage (coming from analyzing page)
      const cached = sessionStorage.getItem("fashionResult");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setResult({
            overallGrade: parsed.overallGrade,
            overallScore: parsed.overallScore,
            categoryScores: parsed.categoryScores,
            judgeFeedbacks: parsed.judgeFeedbacks,
            styleProfile: parsed.styleProfile,
            extractedItems: parsed.extractedItems,
          });

          // Get image URLs from session
          const sessionData = sessionStorage.getItem("fashionJudge");
          if (sessionData) {
            const { imageUrls: urls } = JSON.parse(sessionData);
            setImageUrls(urls || []);
          }

          setLoading(false);
          return;
        } catch {
          // Fall through to DB fetch
        }
      }

      // Fetch from Supabase
      try {
        const { data: sessionData } = await supabase
          .from("analysis_sessions")
          .select("*")
          .eq("id", sessionId)
          .single();

        if (sessionData) {
          setImageUrls(sessionData.image_urls || []);
        }

        const { data: resultData } = await supabase
          .from("analysis_results")
          .select("*")
          .eq("session_id", sessionId)
          .single();

        if (resultData) {
          setResult({
            overallGrade: resultData.overall_grade,
            overallScore: resultData.overall_score,
            categoryScores: resultData.category_scores,
            judgeFeedbacks: resultData.judge_feedbacks,
            styleProfile: resultData.style_profile,
            extractedItems: resultData.extracted_items,
          });
        } else {
          // No result found
          router.push("/upload");
          return;
        }
      } catch {
        router.push("/upload");
        return;
      }

      setLoading(false);
    };

    loadResult();
  }, [sessionId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-neutral-300 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-neutral-500">결과를 찾을 수 없습니다.</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="px-6 pt-8">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <Link
            href="/"
            className="text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            Fashion Judge
          </Link>
          <Link
            href="/upload"
            className="text-xs text-neutral-400 hover:text-neutral-600 transition-colors"
          >
            다시 평가하기 →
          </Link>
        </div>
      </div>

      {/* Grade Hero */}
      <GradeCard grade={result.overallGrade} score={result.overallScore} />

      {/* Divider */}
      <div className="max-w-4xl mx-auto border-t border-neutral-200" />

      {/* Radar Chart */}
      <ScoreRadarChart categoryScores={result.categoryScores} />

      {/* Divider */}
      <div className="max-w-4xl mx-auto border-t border-neutral-200" />

      {/* Judge Feedbacks */}
      <JudgePanel feedbacks={result.judgeFeedbacks} />

      {/* Divider */}
      <div className="max-w-4xl mx-auto border-t border-neutral-200" />

      {/* Style Profile */}
      <StyleProfile profile={result.styleProfile} />

      {/* Divider */}
      <div className="max-w-4xl mx-auto border-t border-neutral-200" />

      {/* Clothing Items */}
      <ClothingItemCard items={result.extractedItems} imageUrls={imageUrls} />

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="text-center py-16 px-6"
      >
        <Link href="/upload">
          <button className="bg-black text-white px-10 py-4 text-sm tracking-wider uppercase hover:bg-neutral-800 transition-colors cursor-pointer">
            다시 평가하기
          </button>
        </Link>
        <p className="text-xs text-neutral-400 mt-6">
          Fashion Judge &copy; {new Date().getFullYear()}
        </p>
      </motion.div>
    </main>
  );
}
