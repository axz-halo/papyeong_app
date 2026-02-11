"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { JUDGES } from "@/constants/judges";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto"
        >
          <p className="text-sm tracking-[0.3em] uppercase text-neutral-400 mb-6">
            Fashion Judge
          </p>
          <h1 className="text-4xl md:text-6xl font-light tracking-tight leading-tight mb-6">
            당신의 패션,
            <br />
            <span className="font-semibold">솔직하게 평가합니다</span>
          </h1>
          <p className="text-neutral-500 text-lg leading-relaxed mb-12 max-w-lg mx-auto">
            전신 사진 5~10장을 업로드하면
            <br />
            AI 심사위원 5명이 날카롭게 분석합니다.
            <br />
            <span className="text-neutral-800 font-medium">
              S, A, B, C, 밤티
            </span>{" "}
            — 당신의 등급은?
          </p>

          <Link href="/upload">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="bg-black text-white px-10 py-4 text-sm tracking-wider uppercase hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              패션 평가 시작하기
            </motion.button>
          </Link>
        </motion.div>
      </section>

      {/* Judges Preview */}
      <section className="border-t border-neutral-200 px-6 py-20">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-10 text-center">
            5인의 심사위원
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {JUDGES.map((judge, i) => (
              <motion.div
                key={judge.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.4 }}
                className="text-center"
              >
                <div className="text-3xl mb-3">{judge.avatar}</div>
                <p className="text-sm font-medium">{judge.name}</p>
                <p className="text-xs text-neutral-400 mt-1">{judge.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-neutral-200 px-6 py-20">
        <div className="max-w-3xl mx-auto">
          <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-10 text-center">
            이용 방법
          </p>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                step: "01",
                title: "사진 업로드",
                desc: "전신이 나온 사진 5~10장을 업로드합니다",
              },
              {
                step: "02",
                title: "AI 분석",
                desc: "5명의 심사위원이 다양한 관점에서 평가합니다",
              },
              {
                step: "03",
                title: "결과 확인",
                desc: "등급, 점수, 피드백, 아이템 분석까지 한눈에",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 * i }}
                className="text-center md:text-left"
              >
                <p className="text-xs text-neutral-300 font-mono mb-2">
                  {item.step}
                </p>
                <p className="font-medium mb-1">{item.title}</p>
                <p className="text-sm text-neutral-500">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 px-6 py-8 text-center">
        <p className="text-xs text-neutral-400">
          Fashion Judge &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </main>
  );
}
