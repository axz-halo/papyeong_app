"use client";

import { useCallback, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ImageUploaderProps {
  images: File[];
  setImages: (images: File[]) => void;
  maxImages?: number;
  minImages?: number;
}

export default function ImageUploader({
  images,
  setImages,
  maxImages = 10,
  minImages = 5,
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const newFiles = Array.from(files).filter((f) =>
        f.type.startsWith("image/")
      );
      const combined = [...images, ...newFiles].slice(0, maxImages);
      setImages(combined);
    },
    [images, setImages, maxImages]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <div className="w-full">
      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-sm p-12 text-center cursor-pointer transition-all
          ${
            isDragging
              ? "border-black bg-neutral-50"
              : "border-neutral-300 hover:border-neutral-400"
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
        <div className="text-neutral-400 mb-3 text-4xl">+</div>
        <p className="text-sm text-neutral-600">
          이미지를 드래그하거나 클릭하여 업로드
        </p>
        <p className="text-xs text-neutral-400 mt-2">
          전신이 나온 사진 {minImages}~{maxImages}장 (JPG, PNG, WEBP)
        </p>
      </div>

      {/* Count indicator */}
      <div className="flex justify-between items-center mt-4 mb-2">
        <p className="text-xs text-neutral-400">
          {images.length} / {maxImages}장
        </p>
        {images.length > 0 && images.length < minImages && (
          <p className="text-xs text-red-500">
            최소 {minImages}장 이상 업로드해주세요
          </p>
        )}
      </div>

      {/* Preview Grid */}
      <AnimatePresence>
        {images.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-3 md:grid-cols-5 gap-3 mt-4"
          >
            {images.map((file, i) => (
              <motion.div
                key={`${file.name}-${i}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative aspect-[3/4] bg-neutral-100 rounded-sm overflow-hidden group"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Upload ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(i);
                  }}
                  className="absolute top-1 right-1 w-6 h-6 bg-black/60 text-white text-xs rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                >
                  ×
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-[10px] text-center py-0.5">
                  {i + 1}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
