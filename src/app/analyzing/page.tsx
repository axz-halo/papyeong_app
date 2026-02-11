"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import AnalyzingScreen from "@/components/AnalyzingScreen";
import { JUDGES } from "@/constants/judges";

export default function AnalyzingPage() {
  const [currentJudgeIndex, setCurrentJudgeIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const router = useRouter();
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const sessionData = sessionStorage.getItem("fashionJudge");
    if (!sessionData) {
      router.push("/upload");
      return;
    }

    const { sessionId, imageUrls } = JSON.parse(sessionData);

    // Animate progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 3;
      });
    }, 500);

    // Rotate through judges
    const judgeInterval = setInterval(() => {
      setCurrentJudgeIndex((prev) => {
        if (prev >= JUDGES.length) return prev;
        return prev + 1;
      });
    }, 8000);

    // Start analysis
    const runAnalysis = async () => {
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId, imageUrls }),
        });

        if (!res.ok) throw new Error("Analysis failed");

        const result = await res.json();

        // Store result
        sessionStorage.setItem("fashionResult", JSON.stringify(result));

        // Complete progress
        setProgress(100);
        setCurrentJudgeIndex(JUDGES.length);

        clearInterval(progressInterval);
        clearInterval(judgeInterval);

        // Navigate to result
        setTimeout(() => {
          router.push(`/result/${sessionId}`);
        }, 1000);
      } catch (error) {
        console.error("Analysis error:", error);
        clearInterval(progressInterval);
        clearInterval(judgeInterval);
        alert("분석 중 오류가 발생했습니다. 다시 시도해주세요.");
        router.push("/upload");
      }
    };

    runAnalysis();

    return () => {
      clearInterval(progressInterval);
      clearInterval(judgeInterval);
    };
  }, [router]);

  return <AnalyzingScreen currentJudgeIndex={currentJudgeIndex} progress={progress} />;
}
