// ── Grade System ──
export type Grade = "S" | "A" | "B" | "C" | "밤티";

// ── Category Scores ──
export interface CategoryScores {
  colorMatching: number; // 컬러 매칭
  fitSilhouette: number; // 핏 & 실루엣
  trendRelevance: number; // 트렌드 반영도
  tpoAppropriateness: number; // TPO 적합성
  accessoriesDetail: number; // 악세서리 & 디테일
  overallHarmony: number; // 전체 조화
}

export const CATEGORY_LABELS: Record<keyof CategoryScores, string> = {
  colorMatching: "컬러 매칭",
  fitSilhouette: "핏 & 실루엣",
  trendRelevance: "트렌드 반영도",
  tpoAppropriateness: "TPO 적합성",
  accessoriesDetail: "악세서리 & 디테일",
  overallHarmony: "전체 조화",
};

// ── Judge ──
export interface Judge {
  id: string;
  name: string;
  role: string;
  avatar: string; // emoji
  style: string;
  description: string;
}

export interface JudgeFeedback {
  judgeId: string;
  judgeName: string;
  judgeRole: string;
  judgeAvatar: string;
  score: number;
  grade: Grade;
  comment: string;
  strengths: string[];
  weaknesses: string[];
}

// ── Style Profile ──
export interface StyleProfile {
  primaryStyle: string; // e.g. "미니멀", "스트릿", "클래식"
  secondaryStyle: string;
  styleDescription: string;
  recommendedLooks: string[];
  avoidStyles: string[];
  colorPalette: string[]; // 추천 컬러
  overallImpression: string;
}

// ── Extracted Clothing Item ──
export interface ClothingItem {
  id: string;
  category: string; // 상의, 하의, 아우터, 신발, 악세서리
  name: string; // e.g. "오버사이즈 블랙 후드"
  color: string;
  estimatedStyle: string; // e.g. "스트릿웨어"
  rating: string; // e.g. "적합", "개선 필요"
  tip: string;
  imageIndex: number; // which uploaded image
}

// ── Full Analysis Result ──
export interface AnalysisResult {
  overallGrade: Grade;
  overallScore: number;
  categoryScores: CategoryScores;
  judgeFeedbacks: JudgeFeedback[];
  styleProfile: StyleProfile;
  extractedItems: ClothingItem[];
}

// ── Session ──
export interface AnalysisSession {
  id: string;
  created_at: string;
  status: "pending" | "analyzing" | "completed" | "failed";
  image_urls: string[];
}
