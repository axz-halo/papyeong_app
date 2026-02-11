import { NextRequest, NextResponse } from "next/server";
import { analyzeWithGemini, fetchImageAsBase64 } from "@/lib/gemini";
import { buildItemExtractionPrompt } from "@/lib/prompts";
import { ClothingItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { imageUrls } = await req.json();

    if (!imageUrls || imageUrls.length === 0) {
      return NextResponse.json(
        { error: "이미지 URL이 필요합니다" },
        { status: 400 }
      );
    }

    const imageBase64Array = await Promise.all(
      imageUrls.map((url: string) => fetchImageAsBase64(url))
    );

    const response = await analyzeWithGemini(
      "당신은 패션 아이템 분석 전문가입니다. 반드시 JSON 배열 형식으로만 응답하세요.",
      buildItemExtractionPrompt(),
      imageBase64Array
    );

    let items: ClothingItem[] = [];
    try {
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        items = JSON.parse(jsonMatch[0]).map(
          (item: ClothingItem, idx: number) => ({
            ...item,
            id: `item-${idx}`,
          })
        );
      }
    } catch {
      console.error("Failed to parse items:", response.substring(0, 200));
    }

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Item extraction error:", error);
    return NextResponse.json(
      { error: "아이템 추출 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
