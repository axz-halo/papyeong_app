"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ImageUploader from "@/components/ImageUploader";
import Link from "next/link";

export default function UploadPage() {
  const [images, setImages] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const canSubmit = images.length >= 5 && images.length <= 10 && !isUploading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsUploading(true);
    setError(null);

    try {
      // Upload images to Supabase Storage via API
      const formData = new FormData();
      images.forEach((file) => {
        formData.append("images", file);
      });

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error("이미지 업로드에 실패했습니다");
      }

      const { sessionId, imageUrls } = await uploadRes.json();

      // Store session info in sessionStorage for the analyzing page
      sessionStorage.setItem(
        "fashionJudge",
        JSON.stringify({ sessionId, imageUrls })
      );

      router.push("/analyzing");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다"
      );
      setIsUploading(false);
    }
  };

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <Link
          href="/"
          className="text-xs tracking-[0.2em] uppercase text-neutral-400 hover:text-neutral-600 transition-colors"
        >
          ← Fashion Judge
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10"
        >
          <h1 className="text-2xl font-light mb-2">사진 업로드</h1>
          <p className="text-sm text-neutral-500 mb-10">
            다양한 각도와 스타일의 전신 사진을 업로드해주세요.
          </p>

          <ImageUploader images={images} setImages={setImages} />

          {error && (
            <p className="text-sm text-red-500 mt-4 text-center">{error}</p>
          )}

          <div className="mt-10 flex justify-center">
            <motion.button
              whileHover={canSubmit ? { scale: 1.02 } : {}}
              whileTap={canSubmit ? { scale: 0.98 } : {}}
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`
                px-10 py-4 text-sm tracking-wider uppercase transition-all cursor-pointer
                ${
                  canSubmit
                    ? "bg-black text-white hover:bg-neutral-800"
                    : "bg-neutral-200 text-neutral-400 cursor-not-allowed"
                }
              `}
            >
              {isUploading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  업로드 중...
                </span>
              ) : (
                "패션 평가 시작"
              )}
            </motion.button>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
