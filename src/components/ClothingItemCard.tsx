"use client";

import { motion } from "framer-motion";
import { ClothingItem } from "@/lib/types";

interface ClothingItemCardProps {
  items: ClothingItem[];
  imageUrls: string[];
}

function getRatingColor(rating: string) {
  if (rating === "좋음") return "text-black bg-neutral-100";
  if (rating === "보통") return "text-neutral-500 bg-neutral-50";
  return "text-red-600 bg-red-50";
}

function getCategoryIcon(category: string) {
  switch (category) {
    case "상의":
      return "👕";
    case "하의":
      return "👖";
    case "아우터":
      return "🧥";
    case "신발":
      return "👟";
    case "악세서리":
      return "⌚";
    case "가방":
      return "👜";
    default:
      return "👔";
  }
}

export default function ClothingItemCard({
  items,
  imageUrls,
}: ClothingItemCardProps) {
  // Group items by image index
  const groupedByImage = items.reduce(
    (acc, item) => {
      const idx = item.imageIndex ?? 0;
      if (!acc[idx]) acc[idx] = [];
      acc[idx].push(item);
      return acc;
    },
    {} as Record<number, ClothingItem[]>
  );

  return (
    <div className="py-12 px-6">
      <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-8 text-center">
        아이템 분석
      </p>

      <div className="max-w-4xl mx-auto space-y-10">
        {Object.entries(groupedByImage).map(([imageIdx, imageItems]) => (
          <motion.div
            key={imageIdx}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Number(imageIdx) * 0.1 }}
          >
            {/* Image reference */}
            <div className="flex items-center gap-4 mb-4">
              {imageUrls[Number(imageIdx)] && (
                <div className="w-16 h-20 bg-neutral-100 rounded-sm overflow-hidden shrink-0">
                  <img
                    src={imageUrls[Number(imageIdx)]}
                    alt={`Look ${Number(imageIdx) + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <p className="text-xs text-neutral-400">
                Look #{Number(imageIdx) + 1}
              </p>
            </div>

            {/* Items grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {imageItems.map((item, i) => (
                <div
                  key={item.id || i}
                  className="border border-neutral-200 p-4 flex gap-3"
                >
                  <span className="text-xl shrink-0">
                    {getCategoryIcon(item.category)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium truncate">
                        {item.name}
                      </p>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-sm shrink-0 ${getRatingColor(item.rating)}`}
                      >
                        {item.rating}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-1">
                      {item.category} · {item.color} · {item.estimatedStyle}
                    </p>
                    <p className="text-xs text-neutral-500">{item.tip}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
