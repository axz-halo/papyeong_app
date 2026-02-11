"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import ImageUploader from "@/components/ImageUploader";
import { supabaseClient } from "@/lib/supabase-client";
import Link from "next/link";

export default function UploadPage() {
  const [images, setImages] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const canSubmit = images.length >= 5 && images.length <= 10 && !isUploading;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    try {
      const sessionId = crypto.randomUUID();

      // Create session in Supabase
      const { error: sessionError } = await supabaseClient
        .from("analysis_sessions")
        .insert({ id: sessionId, status: "pending", image_urls: [] });

      if (sessionError) {
        throw new Error("세션 생성에 실패했습니다: " + sessionError.message);
      }

      // Upload images directly to Supabase Storage from browser
      const imageUrls: string[] = [];

      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `${sessionId}/${i}.${ext}`;

        const { error: uploadError } = await supabaseClient.storage
          .from("fashion-images")
          .upload(filePath, file, {
            contentType: file.type,
            upsert: true,
          });

        if (uploadError) {
          console.error("Upload error:", uploadError);
          throw new Error(`이미지 ${i + 1} 업로드 실패: ${uploadError.message}`);
        }

        const {
          data: { publicUrl },
        } = supabaseClient.storage
          .from("fashion-images")
          .getPublicUrl(filePath);

        imageUrls.push(publicUrl);
        setUploadProgress(Math.round(((i + 1) / images.length) * 100));
      }

      // Update session with image URLs
      await supabaseClient
        .from("analysis_sessions")
        .update({ image_urls: imageUrls })
        .eq("id", sessionId);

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

          <div className="mt-10 flex flex-col items-center gap-3">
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
                  업로드 중... {uploadProgress}%
                </span>
              ) : (
                "패션 평가 시작"
              )}
            </motion.button>

            {isUploading && (
              <div className="w-48 h-[2px] bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-black transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}
