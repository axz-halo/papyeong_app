import { Grade } from "./types";

export function getGrade(score: number): Grade {
  if (score >= 90) return "S";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "밤티";
}

export function getGradeColor(grade: Grade): string {
  switch (grade) {
    case "S":
      return "#000000";
    case "A":
      return "#1a1a1a";
    case "B":
      return "#555555";
    case "C":
      return "#888888";
    case "밤티":
      return "#cc0000";
  }
}

export function getGradeDescription(grade: Grade): string {
  switch (grade) {
    case "S":
      return "압도적 패셔니스타";
    case "A":
      return "센스 있는 스타일링";
    case "B":
      return "무난한 평균";
    case "C":
      return "개선 필요";
    case "밤티":
      return "긴급 스타일 리셋 필요";
  }
}

export function getGradeBgClass(grade: Grade): string {
  switch (grade) {
    case "S":
      return "bg-black text-white";
    case "A":
      return "bg-neutral-800 text-white";
    case "B":
      return "bg-neutral-500 text-white";
    case "C":
      return "bg-neutral-300 text-neutral-800";
    case "밤티":
      return "bg-red-600 text-white";
  }
}
