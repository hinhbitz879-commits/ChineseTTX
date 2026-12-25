/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";
import { Check } from "lucide-react";

export interface TextbookCoverInfo {
  code: string;
  name: string;
  shortName: string;
  gradeNum: number;
  termName: string; // "上册" or "下册"
  bgGradient: string; // CSS style gradient for cover
  illustration: string; // Curated Unsplash watercolor nature illustration
  accentColor: string; // Tailwind color for border/text highlights
  spineColor: string; // Color of the mock spine
  badgeBg: string; // Tailwind badge background
  textBadgeColor: string; // Tailwind badge text color
}

export const TEXTBOOK_COVERS_METADATA: Record<string, TextbookCoverInfo> = {
  "L1上": {
    code: "L1上",
    name: "一年级上册",
    shortName: "一上",
    gradeNum: 1,
    termName: "上册",
    bgGradient: "linear-gradient(135deg, #fefebd 0%, #fbd57e 100%)",
    illustration: "https://images.unsplash.com/photo-1607434472257-d9f8e57a643d?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-amber-800 border-amber-300",
    spineColor: "bg-amber-600/20",
    badgeBg: "bg-amber-100",
    textBadgeColor: "text-amber-800"
  },
  "L1下": {
    code: "L1下",
    name: "一年级下册",
    shortName: "一下",
    gradeNum: 1,
    termName: "下册",
    bgGradient: "linear-gradient(135deg, #e0f8de 0%, #acd8aa 100%)",
    illustration: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-green-800 border-green-300",
    spineColor: "bg-green-600/20",
    badgeBg: "bg-green-100",
    textBadgeColor: "text-green-850"
  },
  "L2上": {
    code: "L2上",
    name: "二年级上册",
    shortName: "二上",
    gradeNum: 2,
    termName: "上册",
    bgGradient: "linear-gradient(135deg, #fde4cb 0%, #ef9c52 100%)",
    illustration: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-orange-905 border-orange-300",
    spineColor: "bg-orange-600/20",
    badgeBg: "bg-orange-100",
    textBadgeColor: "text-orange-900"
  },
  "L2下": {
    code: "L2下",
    name: "二年级下册",
    shortName: "二下",
    gradeNum: 2,
    termName: "下册",
    bgGradient: "linear-gradient(135deg, #fce2eb 0%, #f984ab 100%)",
    illustration: "https://images.unsplash.com/photo-1522748906645-95d8adfd52c7?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-pink-800 border-pink-300",
    spineColor: "bg-pink-600/20",
    badgeBg: "bg-pink-100",
    textBadgeColor: "text-pink-800"
  },
  "L3上": {
    code: "L3上",
    name: "三年级上册",
    shortName: "三上",
    gradeNum: 3,
    termName: "上册",
    bgGradient: "linear-gradient(135deg, #e0f2f1 0%, #4db6ac 100%)",
    illustration: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-teal-800 border-teal-300",
    spineColor: "bg-teal-600/20",
    badgeBg: "bg-teal-100",
    textBadgeColor: "text-teal-850"
  },
  "L3下": {
    code: "L3下",
    name: "三年级下册",
    shortName: "三下",
    gradeNum: 3,
    termName: "下册",
    bgGradient: "linear-gradient(135deg, #e3f2fd 0%, #64b5f6 100%)",
    illustration: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-blue-800 border-blue-300",
    spineColor: "bg-blue-600/20",
    badgeBg: "bg-blue-100",
    textBadgeColor: "text-blue-800"
  },
  "L4上": {
    code: "L4上",
    name: "四年级上册",
    shortName: "四上",
    gradeNum: 4,
    termName: "上册",
    bgGradient: "linear-gradient(135deg, #f3e5f5 0%, #ba68c8 100%)",
    illustration: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-purple-800 border-purple-300",
    spineColor: "bg-purple-600/20",
    badgeBg: "bg-purple-100",
    textBadgeColor: "text-purple-800"
  },
  "L4下": {
    code: "L4下",
    name: "四年级下册",
    shortName: "四下",
    gradeNum: 4,
    termName: "下册",
    bgGradient: "linear-gradient(135deg, #e8eaf6 0%, #7986cb 100%)",
    illustration: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-indigo-800 border-indigo-300",
    spineColor: "bg-indigo-600/20",
    badgeBg: "bg-indigo-100",
    textBadgeColor: "text-indigo-850"
  },
  "L5上": {
    code: "L5上",
    name: "五年级上册",
    shortName: "五上",
    gradeNum: 5,
    termName: "上册",
    bgGradient: "linear-gradient(135deg, #fbeec1 0%, #c49a6c 100%)",
    illustration: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-stone-850 border-stone-300",
    spineColor: "bg-stone-800/25",
    badgeBg: "bg-stone-100",
    textBadgeColor: "text-stone-850"
  },
  "L5下": {
    code: "L5下",
    name: "五年级下册",
    shortName: "五下",
    gradeNum: 5,
    termName: "下册",
    bgGradient: "linear-gradient(135deg, #d2fbf0 0%, #4ec5a7 100%)",
    illustration: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-emerald-800 border-emerald-300",
    spineColor: "bg-emerald-600/20",
    badgeBg: "bg-emerald-100",
    textBadgeColor: "text-emerald-800"
  },
  "L6上": {
    code: "L6上",
    name: "六年级上册",
    shortName: "六上",
    gradeNum: 6,
    termName: "上册",
    bgGradient: "linear-gradient(135deg, #f4ecd8 0%, #aa8c64 100%)",
    illustration: "https://images.unsplash.com/photo-1434064511983-18c6dae20ed5?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-amber-900 border-amber-600/30",
    spineColor: "bg-amber-800/30",
    badgeBg: "bg-amber-100/80",
    textBadgeColor: "text-amber-900"
  },
  "L6下": {
    code: "L6下",
    name: "六年级下册",
    shortName: "六下",
    gradeNum: 6,
    termName: "下册",
    bgGradient: "linear-gradient(135deg, #e0f2f1 0%, #37a28e 100%)",
    illustration: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=300&auto=format&fit=crop&q=80",
    accentColor: "text-teal-900 border-teal-600/30",
    spineColor: "bg-teal-750/35",
    badgeBg: "bg-teal-100/80",
    textBadgeColor: "text-teal-900"
  }
};

const NUMBER_MAP = ["零", "一", "二", "三", "四", "五", "六"];

interface TextbookCoverProps {
  key?: string | number;
  gradeCode: string;
  learnedCount?: number;
  totalCount?: number;
  progressPercent?: number;
  onClick?: () => void;
  isSelected?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function TextbookCover({
  gradeCode,
  learnedCount = 0,
  totalCount = 1,
  progressPercent = 0,
  onClick,
  isSelected = false,
  size = "md"
}: TextbookCoverProps) {
  const metadata = TEXTBOOK_COVERS_METADATA[gradeCode];
  if (!metadata) return null;

  const isCompleted = learnedCount > 0 && learnedCount === totalCount;
  
  // Choose sizes depending on layout context
  const dimensionsClassName = size === "sm" 
    ? "w-28 h-36" 
    : size === "md" 
    ? "w-36 h-[200px]" 
    : "w-48 h-[260px]";

  const textHeaderSize = size === "sm" ? "text-[6px]" : "text-[8px]";
  const textTitleSize = size === "sm" ? "text-xl" : size === "md" ? "text-2xl" : "text-3xl";
  const textPinyinSize = size === "sm" ? "text-[5px]" : "text-[7px]";
  const textBadgeSize = size === "sm" ? "text-[8px] px-1 py-0.2" : "text-[10px] px-2 py-0.5";
  const illustrationHeight = size === "sm" ? "h-14" : size === "md" ? "h-20" : "h-28";

  return (
    <motion.div
      id={`book-cover-${gradeCode}`}
      whileHover={{ scale: 1.05, y: -4, rotateY: -8 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      style={{ perspective: "1000px" }}
      className="cursor-pointer relative group shrink-0"
    >
      {/* 3D Depth Shadow under active tilting */}
      <div className={`absolute inset-0 bg-black/15 group-hover:bg-black/25 rounded-xl blur-md -rotate-1 group-hover:-rotate-3 transition-all duration-350 ${size === "sm" ? "translate-x-1 translate-y-1" : "translate-x-2 translate-y-2"}`} />

      {/* Main Book Shell */}
      <div
        style={{
          background: metadata.bgGradient,
          transformStyle: "preserve-3d"
        }}
        className={`
          ${dimensionsClassName}
          rounded-xl border border-white/40 shadow-xs relative overflow-hidden flex flex-col justify-between p-3 select-none
          ${isSelected ? "ring-3 ring-green-400 outline-hidden" : ""}
          ${isCompleted ? "border-green-400/50" : ""}
          transition-shadow duration-300
        `}
      >
        {/* Subtle texture overlay for book feel */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff20_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40 mix-blend-overlay" />
        <div className="absolute inset-0 bg-radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.45)_0%,transparent_70%) pointer-events-none" />

        {/* Mock Book Spine / Left Bind Joint */}
        <div className={`absolute left-0 top-0 bottom-0 w-2.5 ${metadata.spineColor} z-10 border-r border-[#ffffff20]`} />

        {/* Top Header: National PEP Emblem Text */}
        <div className="flex justify-between items-start pl-2">
          <div className="flex flex-col">
            <span className={`font-serif scale-80 origin-left tracking-normal font-extrabold ${metadata.textBadgeColor} ${textHeaderSize}`}>
              教育部审定·国家统编
            </span>
            <span className={`font-mono text-stone-500 scale-75 origin-left tracking-wider ${textHeaderSize} uppercase mt-0.5`}>
              PEP CHINESE
            </span>
          </div>

          {/* Core progress circle badge floating at the top-right corner */}
          <div className="bg-white/80 backdrop-blur-md border border-white px-1.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs hover:bg-white transition-colors">
            {isCompleted ? (
              <Check className="w-2.5 h-2.5 text-green-500 stroke-[3]" />
            ) : (
              <span className="text-[8px] font-mono font-black text-slate-700">
                {Math.round(progressPercent)}%
              </span>
            )}
          </div>
        </div>

        {/* Center Section: "语文" Title Badge (Vertical Calligraphic Medallion) */}
        <div className="flex flex-col items-center justify-center my-1 z-10">
          <div className="relative bg-white/75 backdrop-blur-xs shadow-xs px-3.5 py-2 rounded-2xl border border-white/60 flex flex-col items-center justify-center">
            {/* Pinyin representation */}
            <span className={`font-mono text-stone-400 font-bold tracking-widest ${textPinyinSize} uppercase mb-[1px]`}>
              Yǔ Wén
            </span>
            <h3 style={{ fontFamily: "serif" }} className={`font-black text-stone-800 ${textTitleSize} leading-none tracking-normal flex flex-col items-center`}>
              <span>语</span>
              <span className="mt-0.5">文</span>
            </h3>

            {/* Little decorative underline brushstroke */}
            <div className="w-5 h-[2px] bg-red-400/50 rounded-full mt-1.5" />
          </div>
        </div>

        {/* Center Artwork: Curved Watercolor Illustration */}
        <div className="relative w-full overflow-hidden rounded-xl border border-white/50 shadow-inner group-hover:scale-98 transition-transform duration-350 z-5">
          <img
            src={metadata.illustration}
            alt={metadata.name}
            referrerPolicy="no-referrer"
            className={`${illustrationHeight} w-full object-cover saturate-85 contrast-95 transition-all duration-350 group-hover:saturate-105`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Bottom Panel: Grade Info */}
        <div className="text-center z-10 pl-2">
          <p className="font-extrabold text-[#111111] tracking-wider text-xs flex justify-center items-center gap-1">
            <span>{NUMBER_MAP[metadata.gradeNum]}年级</span>
            <span className={`text-[10px] scale-90 ${metadata.textBadgeColor} font-bold bg-white/40 border border-white/30 px-1 py-[1px] rounded-md`}>
              {metadata.termName}
            </span>
          </p>
          <span className="text-[6px] tracking-widest text-[#555555] opacity-80 scale-85 inline-block font-sans mt-0.5">
            人民教育出版社
          </span>
        </div>

        {/* Completion Bar highlight */}
        {progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10 overflow-hidden leading-none">
            <div 
              style={{ width: `${progressPercent}%` }} 
              className={`h-full ${isCompleted ? "bg-green-500" : "bg-blue-500 opacity-70"}`} 
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
