import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { analyzeWithClaude, fetchImageAsBase64 } from "@/lib/claude";
import {
  buildJudgeSystemPrompt,
  buildJudgeUserPrompt,
  buildStyleAnalysisPrompt,
  buildItemExtractionPrompt,
} from "@/lib/prompts";
import { JUDGES } from "@/constants/judges";
import { getGrade } from "@/lib/grading";
import {
  CategoryScores,
  JudgeFeedback,
  StyleProfile,
  ClothingItem,
} from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 120; // Allow up to 120s for Vercel

function safeJsonParse<T>(text: string): T | null {
  try {
    // Try to extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as T;
    }
    return JSON.parse(text) as T;
  } catch {
    console.error("Failed to parse JSON:", text.substring(0, 200));
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const { sessionId, imageUrls } = await req.json();

    if (!sessionId || !imageUrls || imageUrls.length === 0) {
      return NextResponse.json(
        { error: "세션 정보가 올바르지 않습니다" },
        { status: 400 }
      );
    }

    // Update session status
    await supabase
      .from("analysis_sessions")
      .update({ status: "analyzing" })
      .eq("id", sessionId);

    // Fetch all images as base64
    const imageBase64Array = await Promise.all(
      imageUrls.map((url: string) => fetchImageAsBase64(url))
    );

    // Run all 5 judges in parallel
    const judgePromises = JUDGES.map(async (judge) => {
      const systemPrompt = buildJudgeSystemPrompt(judge);
      const userPrompt = buildJudgeUserPrompt();

      const response = await analyzeWithClaude(
        systemPrompt,
        userPrompt,
        imageBase64Array
      );

      const parsed = safeJsonParse<{
        score: number;
        grade: string;
        comment: string;
        strengths: string[];
        weaknesses: string[];
        categoryScores: CategoryScores;
      }>(response);

      if (!parsed) {
        return {
          judgeId: judge.id,
          judgeName: judge.name,
          judgeRole: judge.role,
          judgeAvatar: judge.avatar,
          score: 50,
          grade: getGrade(50),
          comment: "분석에 실패했습니다. 다시 시도해주세요.",
          strengths: [],
          weaknesses: [],
          categoryScores: {
            colorMatching: 50,
            fitSilhouette: 50,
            trendRelevance: 50,
            tpoAppropriateness: 50,
            accessoriesDetail: 50,
            overallHarmony: 50,
          },
        };
      }

      return {
        judgeId: judge.id,
        judgeName: judge.name,
        judgeRole: judge.role,
        judgeAvatar: judge.avatar,
        score: parsed.score,
        grade: getGrade(parsed.score),
        comment: parsed.comment,
        strengths: parsed.strengths || [],
        weaknesses: parsed.weaknesses || [],
        categoryScores: parsed.categoryScores,
      };
    });

    // Run style analysis in parallel
    const stylePromise = analyzeWithClaude(
      "당신은 세계적인 패션 스타일 분석가입니다. 반드시 JSON 형식으로만 응답하세요.",
      buildStyleAnalysisPrompt(),
      imageBase64Array
    );

    // Run item extraction in parallel
    const itemsPromise = analyzeWithClaude(
      "당신은 패션 아이템 분석 전문가입니다. 반드시 JSON 배열 형식으로만 응답하세요.",
      buildItemExtractionPrompt(),
      imageBase64Array
    );

    // Wait for all
    const [judgeFeedbacks, styleResponse, itemsResponse] = await Promise.all([
      Promise.all(judgePromises),
      stylePromise,
      itemsPromise,
    ]);

    // Parse style analysis
    const styleProfile = safeJsonParse<StyleProfile>(styleResponse) || {
      primaryStyle: "분석 중",
      secondaryStyle: "분석 중",
      styleDescription: "스타일 분석에 실패했습니다.",
      recommendedLooks: [],
      avoidStyles: [],
      colorPalette: [],
      overallImpression: "다시 시도해주세요.",
    };

    // Parse extracted items
    const extractedItems =
      safeJsonParse<ClothingItem[]>(itemsResponse)?.map((item, idx) => ({
        ...item,
        id: `item-${idx}`,
      })) || [];

    // Calculate overall scores
    const allCategoryScores = judgeFeedbacks.map((jf) => jf.categoryScores);
    const avgCategoryScores: CategoryScores = {
      colorMatching: Math.round(
        allCategoryScores.reduce((sum, s) => sum + (s?.colorMatching || 50), 0) /
          JUDGES.length
      ),
      fitSilhouette: Math.round(
        allCategoryScores.reduce(
          (sum, s) => sum + (s?.fitSilhouette || 50),
          0
        ) / JUDGES.length
      ),
      trendRelevance: Math.round(
        allCategoryScores.reduce(
          (sum, s) => sum + (s?.trendRelevance || 50),
          0
        ) / JUDGES.length
      ),
      tpoAppropriateness: Math.round(
        allCategoryScores.reduce(
          (sum, s) => sum + (s?.tpoAppropriateness || 50),
          0
        ) / JUDGES.length
      ),
      accessoriesDetail: Math.round(
        allCategoryScores.reduce(
          (sum, s) => sum + (s?.accessoriesDetail || 50),
          0
        ) / JUDGES.length
      ),
      overallHarmony: Math.round(
        allCategoryScores.reduce(
          (sum, s) => sum + (s?.overallHarmony || 50),
          0
        ) / JUDGES.length
      ),
    };

    const overallScore = Math.round(
      judgeFeedbacks.reduce((sum, jf) => sum + jf.score, 0) / JUDGES.length
    );
    const overallGrade = getGrade(overallScore);

    // Save to database
    const result = {
      session_id: sessionId,
      overall_grade: overallGrade,
      overall_score: overallScore,
      category_scores: avgCategoryScores,
      judge_feedbacks: judgeFeedbacks,
      style_profile: styleProfile,
      extracted_items: extractedItems,
    };

    const { error: insertError } = await supabase
      .from("analysis_results")
      .insert(result);

    if (insertError) {
      console.error("Result insert error:", insertError);
    }

    // Update session status
    await supabase
      .from("analysis_sessions")
      .update({ status: "completed" })
      .eq("id", sessionId);

    return NextResponse.json({
      sessionId,
      overallGrade,
      overallScore,
      categoryScores: avgCategoryScores,
      judgeFeedbacks,
      styleProfile,
      extractedItems,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: "분석 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
