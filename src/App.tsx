/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  CheckCircle, 
  Search, 
  ChevronRight, 
  ChevronDown, 
  Menu, 
  X, 
  Download, 
  Home, 
  RotateCcw, 
  Sparkles, 
  BookMarked, 
  Award, 
  Check, 
  Library, 
  GraduationCap 
} from "lucide-react";
import { 
  parseTextbooks, 
  GRADE_SORT_ORDER, 
  GRADE_MAP, 
  CATEGORIES, 
  TextbookRecord 
} from "./data/textbooks";
import TextbookCover, { TEXTBOOK_COVERS_METADATA } from "./components/TextbookCover";

export default function App() {
  // Parse all 315 PEP textbooks once
  const textbooks = useMemo(() => parseTextbooks(), []);

  // ----------------------------------------------------
  // Core States
  // ----------------------------------------------------
  const [view, setView] = useState<"dashboard" | "detail">("dashboard");
  const [learnedMap, setLearnedMap] = useState<Record<string, boolean>>(() => {
    try {
      const persisted = localStorage.getItem("xiaoxue_chinese_learned");
      return persisted ? JSON.parse(persisted) : {};
    } catch {
      return {};
    }
  });
  
  // Selected lesson inside the Learning details page
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Expanded folders in sidebar: Year -> Unit
  // Stored as Record<string, boolean> to support expandable folders
  const [expandedGrades, setExpandedGrades] = useState<Record<string, boolean>>({});
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});

  // Keep track of loaded iframe states
  const [iframeLoading, setIframeLoading] = useState(false);

  // New Directory Visualization Mode configuration
  const [sidebarMode, setSidebarMode] = useState<"bookshelf" | "accordion">("bookshelf");
  const [selectedGradeInSidebar, setSelectedGradeInSidebar] = useState<string | null>(null);

  // ----------------------------------------------------
  // Sync to LocalStorage
  // ----------------------------------------------------
  useEffect(() => {
    localStorage.setItem("xiaoxue_chinese_learned", JSON.stringify(learnedMap));
  }, [learnedMap]);

  // Current active textbook object
  const activeLesson = useMemo(() => {
    if (!selectedLessonId) return null;
    return textbooks.find(t => t.id === selectedLessonId) || null;
  }, [textbooks, selectedLessonId]);

  // Whenever lesson is updated, ensure its parent grade folders are expanded
  useEffect(() => {
    if (activeLesson) {
      setExpandedGrades(prev => ({ ...prev, [activeLesson.grade]: true }));
      
      // Auto focus the bookshelf layout into the grade containing our active lesson
      setSelectedGradeInSidebar(activeLesson.grade);
    }
    // Fade loading spinner for iframe
    setIframeLoading(true);
    const timer = setTimeout(() => setIframeLoading(false), 350);
    return () => clearTimeout(timer);
  }, [selectedLessonId, activeLesson]);

  // ----------------------------------------------------
  // Statistics Calculations
  // ----------------------------------------------------
  const stats = useMemo(() => {
    const totalCount = textbooks.length;
    const learnedCount = textbooks.filter(t => learnedMap[t.id]).length;
    const progressPercent = totalCount > 0 ? Math.round((learnedCount / totalCount) * 105) * 0.95 : 0; // standard 100% cap
    const originalPercent = totalCount > 0 ? Math.round((learnedCount / totalCount) * 100) : 0;

    // Calculate category level progress
    const categoryStats = CATEGORIES.map(category => {
      const categoryLessons = textbooks.filter(t => t.category === category);
      const categoryTotal = categoryLessons.length;
      const categoryLearned = categoryLessons.filter(t => learnedMap[t.id]).length;
      const percent = categoryTotal > 0 ? Math.round((categoryLearned / categoryTotal) * 100) : 0;
      return {
        category,
        learned: categoryLearned,
        total: categoryTotal,
        percent
      };
    });

    // Grade level progress overview
    const gradeStats = GRADE_SORT_ORDER.map(gradeCode => {
      const gradeLessons = textbooks.filter(t => t.grade === gradeCode);
      const learned = gradeLessons.filter(t => learnedMap[t.id]).length;
      const total = gradeLessons.length;
      return {
        code: gradeCode,
        name: GRADE_MAP[gradeCode] || gradeCode,
        learned,
        total,
        percent: total > 0 ? Math.round((learned / total) * 100) : 0
      };
    });

    return {
      totalCount,
      learnedCount,
      percent: originalPercent,
      categoryStats,
      gradeStats
    };
  }, [textbooks, learnedMap]);

  // ----------------------------------------------------
  // Checkbox Toggling
  // ----------------------------------------------------
  const toggleLearned = useCallback((id: string) => {
    setLearnedMap(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    if (window.confirm("确定要重置当前所有的预习进度吗？重新开始学习之旅吧！")) {
      setLearnedMap({});
    }
  }, []);

  // ----------------------------------------------------
  // Dashboard card interaction handlers
  // ----------------------------------------------------
  const handleCategoryClick = useCallback((categoryText: string) => {
    // Find the first lesson with this category
    const matched = textbooks.find(t => t.category === categoryText);
    if (matched) {
      setSelectedLessonId(matched.id);
      setExpandedGrades(prev => ({ ...prev, [matched.grade]: true }));
      setExpandedUnits(prev => ({ ...prev, [`${matched.grade}-${matched.unit}`]: true }));
    }
    setSearchQuery(categoryText);
    setView("detail");
  }, [textbooks]);

  const handleGradeClick = useCallback((gradeCode: string) => {
    // Keep selectedLessonId null so we don't load the iframe immediately, keeping the beautiful 12-cover bookshelf visible!
    setSelectedLessonId(null);
    setExpandedGrades(prev => ({ ...prev, [gradeCode]: true }));
    
    // Select this specific textbook and show its outline in the sidebar
    setSelectedGradeInSidebar(gradeCode);
    setSidebarMode("bookshelf");
    
    setSearchQuery(""); // Clear search to show this grade's full context
    setView("detail");
  }, []);

  // ----------------------------------------------------
  // Sidebar Nested Filtered Dataset (Grade -> Unit -> Textbooks)
  // ----------------------------------------------------
  const sortedAndFilteredTree = useMemo(() => {
    let list = textbooks;
    
    // Simple query fuzzy filtering
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = textbooks.filter(t => 
        t.name.toLowerCase().includes(q) || 
        t.category.toLowerCase().includes(q) ||
        t.points.toLowerCase().includes(q) ||
        (GRADE_MAP[t.grade] || "").toLowerCase().includes(q)
      );
    }

    // Restructure to hierarchy: Grade -> Unit -> Lessons
    const tree: Record<string, Record<string, TextbookRecord[]>> = {};
    
    // Maintain Order key arrays
    const gradesWithData: string[] = [];

    list.forEach(t => {
      if (!tree[t.grade]) {
        tree[t.grade] = {};
        gradesWithData.push(t.grade);
      }
      if (!tree[t.grade][t.unit]) {
        tree[t.grade][t.unit] = [];
      }
      tree[t.grade][t.unit].push(t);
    });

    // Sort grades by order config
    const orderedGrades = GRADE_SORT_ORDER.filter(g => gradesWithData.includes(g));

    return {
      tree,
      orderedGrades
    };
  }, [textbooks, searchQuery]);

  // ----------------------------------------------------
  // CSV Unlearned List Export (UTF-8 with BOM)
  // ----------------------------------------------------
  const exportUnlearnedCSV = useCallback(() => {
    const unlearned = textbooks.filter(t => !learnedMap[t.id]);
    
    if (unlearned.length === 0) {
      alert("太棒了！所有课文你都已预习完毕，没有未学课文！");
      return;
    }

    // CSV Headers
    let csvContent = "年级,单元,课文名,类别,拼音/要点\n";
    
    // Populate rows sorted by Grade Sort Index, then Unit
    const sortedExport = [...unlearned].sort((a, b) => {
      const indexA = GRADE_SORT_ORDER.indexOf(a.grade);
      const indexB = GRADE_SORT_ORDER.indexOf(b.grade);
      if (indexA !== indexB) return indexA - indexB;
      
      const unitA = parseInt(a.unit) || 0;
      const unitB = parseInt(b.unit) || 0;
      if (unitA !== unitB) return unitA - unitB;
      
      return a.name.localeCompare(b.name, "zh-CN");
    });

    sortedExport.forEach(t => {
      const cleanedName = t.name.replace(/"/g, '""');
      const cleanedPinyin = t.pinYin.replace(/"/g, '""');
      csvContent += `"${t.gradeName}","第 ${t.unit} 单元","${cleanedName}","${t.category}","${cleanedPinyin}"\n`;
    });

    // Create file blob with BOM prefix to support Excel Chinese character sets
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `小学语文_未学课文清单_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [textbooks, learnedMap]);

  // Compute overall circular progress dimensions
  const circleRadius = 50;
  const circumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circumference - (stats.percent / 100) * circumference;

  return (
    <div id="app-root" className="min-h-screen text-slate-800 flex flex-col font-sans select-none antialiased" style={{ background: "radial-gradient(circle at top left, #f0f9ff 0%, #e0f2fe 40%, #ecfdf5 100%)" }}>
      
      {/* ----------------------------------------------------
          TOP NAVIGATION HEADER
         ---------------------------------------------------- */}
      <header className="sticky top-0 z-40 bg-white/50 backdrop-blur-xl border-b border-white/80 shadow-md shadow-blue-500/5 px-4 md:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-green-500 text-white p-2.5 rounded-2xl shadow-md cursor-pointer hover:rotate-12 transition-transform duration-350" onClick={() => setView("dashboard")}>
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-black text-slate-800 tracking-tight flex items-center gap-1.5">
              <span>小学语文知识点提前学</span>
              <span className="hidden sm:inline bg-orange-100 text-orange-600 text-xs px-2 py-0.5 rounded-md font-medium">部编版全覆盖</span>
            </h1>
            <p className="text-[10px] md:text-xs text-green-600 font-bold">自主高效预习 课提前学</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {view === "detail" ? (
            <button 
              id="back-home-btn"
              onClick={() => setView("dashboard")}
              className="flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-bold rounded-2xl bg-white/60 hover:bg-white text-slate-700 border border-slate-200/60 shadow-sm transition-all cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>主页仪表盘</span>
            </button>
          ) : (
            <button 
              id="goto-list-btn"
              onClick={() => {
                setSelectedLessonId(null);
                setSelectedGradeInSidebar(null);
                setView("detail");
                setSidebarMode("bookshelf");
              }}
              className="flex items-center gap-1.5 px-4 py-2 text-xs md:text-sm font-bold rounded-2xl bg-green-500 text-white hover:bg-green-600 shadow-md shadow-green-500/10 transition-all cursor-pointer"
            >
              <Library className="w-4 h-4" />
              <span>进入提前学目录</span>
            </button>
          )}

          <button
            id="reset-progress-btn"
            onClick={resetAllProgress}
            title="清空并重置我的学习进度"
            className="p-1.5 md:p-2 rounded-xl text-slate-400 hover:text-orange-500 hover:bg-orange-50 transition-colors border border-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* ----------------------------------------------------
          MAIN DISPLAY VIEW CONTAINERS
         ---------------------------------------------------- */}
      <main className="flex-1 w-full max-w-7xl mx-auto flex flex-col">
        <AnimatePresence mode="wait">
          
          {/* ====================================================
              DASHBOARD VIEW
             ==================================================== */}
          {view === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex-1 p-4 md:p-8 flex flex-col gap-6"
            >
              
              {/* TOP SUMMARY PROGRESS BANNER (GLASSMORPHIC CARD) */}
              <div id="stat-hero-banner" className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white/40 backdrop-blur-xl border border-white/60 rounded-[2.5rem] p-6 md:p-8 shadow-xl shadow-green-500/5">
                
                {/* Circular indicator panel */}
                <div className="md:col-span-4 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200/50 pb-6 md:pb-0 md:pr-6">
                  <div className="relative w-36 h-36 flex items-center justify-center">
                    
                    {/* SVG Circular path */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="72"
                        cy="72"
                        r={circleRadius}
                        className="stroke-slate-200/80"
                        strokeWidth="10"
                        fill="transparent"
                      />
                      <motion.circle
                        cx="72"
                        cy="72"
                        r={circleRadius}
                        className="stroke-[#4caf50]"
                        strokeWidth="10"
                        fill="transparent"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: strokeDashoffset }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        strokeLinecap="round"
                      />
                    </svg>

                    {/* Centered label counts */}
                    <div className="absolute text-center">
                      <div className="text-3xl font-black text-slate-800 tracking-tight">{stats.percent}%</div>
                      <div className="text-[10px] md:text-xs text-slate-400 mt-0.5 font-bold">总进度</div>
                    </div>
                  </div>
                  
                  <div className="text-center mt-3">
                    <span className="text-sm font-bold text-slate-500">已学习课文</span>
                    <h3 className="text-xl font-black text-slate-700">{stats.learnedCount} <span className="text-xs text-slate-400 font-normal">/ {stats.totalCount} 篇</span></h3>
                  </div>
                </div>

                {/* Banner interactive slogan */}
                <div className="md:col-span-8 flex flex-col justify-center text-center md:text-left gap-4 md:pl-4">
                  <div className="inline-flex items-center gap-1.5 text-green-700 font-bold text-xs bg-green-100 rounded-lg self-center md:self-start px-3 py-1">
                    <Sparkles className="w-4 h-4 animate-pulse text-amber-500" />
                    <span>部编版体系 • 小学语文提前学</span>
                  </div>
                  
                  <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight leading-tight">
                    今天，你领先一小步了吗？
                  </h2>
                  <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
                    本书汇集了部编版小学语文1-6年级核心内容，涵盖<b>识字、精美阅读、自主写作和综合学习园地</b>，快在开课前提早点击，掌握写生字、高声朗读、词库积累与古诗背诵的魔法吧！
                  </p>
                  
                  <div className="flex flex-wrap gap-2.5 justify-center md:justify-start pt-2">
                    <button 
                      onClick={() => {
                        setSelectedLessonId(null);
                        setSelectedGradeInSidebar(null);
                        setView("detail");
                        setSidebarMode("bookshelf");
                      }}
                      className="inline-flex items-center gap-2 px-8 py-4 bg-green-500 text-white rounded-3xl font-black text-sm shadow-xl shadow-green-500/20 hover:bg-green-600 hover:scale-102 active:scale-98 transition-all cursor-pointer"
                    >
                      <Library className="w-5 h-5" />
                      <span>开始学习新课文</span>
                    </button>
                    <button 
                      onClick={exportUnlearnedCSV}
                      className="inline-flex items-center gap-2 px-6 py-4 bg-white/50 hover:bg-white/80 text-slate-700 font-bold rounded-[1.5rem] border border-slate-200 transition-all text-sm cursor-pointer shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>导出未学清单 (CSV)</span>
                    </button>
                  </div>
                </div>

              </div>

              {/* MIDDLE HERO LARGE BIG BUTTON */}
              <div className="flex justify-center my-1">
                <motion.button
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    setSelectedLessonId(null);
                    setSelectedGradeInSidebar(null);
                    setView("detail");
                    setSidebarMode("bookshelf");
                  }}
                  className="w-full bg-white/40 backdrop-blur-md border border-white/60 rounded-[2.5rem] p-6 text-slate-800 text-center shadow-lg shadow-blue-500/5 cursor-pointer relative overflow-hidden group hover:bg-white/60 transition-all duration-350"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-green-400/10 rounded-full blur-2xl -mr-10 -mt-10 transform group-hover:scale-125 transition-transform duration-500" />
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                    <div className="bg-green-100 text-green-600 p-4 rounded-[1.5rem] flex items-center justify-center shadow-sm">
                      <BookOpen className="w-8 h-8" />
                    </div>
                    <div className="text-left">
                      <h3 className="text-xl md:text-2xl font-black tracking-tight text-slate-800 flex items-center gap-2">
                        <span>进入提前学目录</span>
                        <span className="text-green-500 group-hover:translate-x-1.5 transition-transform">➔</span>
                      </h3>
                      <p className="text-xs md:text-sm text-slate-500 mt-1">
                        这里有12个学期共计 <span className="font-bold text-slate-700">315 篇</span> 部编版课文和必考古诗词等你解锁，马上开启预习！
                      </p>
                    </div>
                  </div>
                </motion.button>
              </div>

              {/* GRADE ACQUIREMENT ROADMAP - COZY DIGITAL WOODEN BOOKSHELF */}
              <div id="dashboard-bookshelf" className="mt-2 bg-gradient-to-br from-amber-50/50 via-white/50 to-orange-50/20 backdrop-blur-md border border-white/60 p-6 md:p-8 rounded-[2.5rem] shadow-xl shadow-green-500/5 overflow-hidden">
                <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-100 p-2.5 rounded-2xl text-amber-800 shadow-xs">
                      <BookMarked className="w-5 h-5 text-amber-700" />
                    </div>
                    <div>
                      <h4 className="text-base md:text-lg font-extrabold text-slate-800 tracking-tight">
                        部编人教版 • 12册小学语文精修自学书架
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">点击书封即可进入该册单元大纲、浏览核心知识点</p>
                    </div>
                  </div>
                  <div className="bg-white/80 px-4 py-1.5 rounded-2xl border border-slate-200/55 text-xs text-slate-500 font-bold flex items-center gap-2 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span>总预习度:</span>
                    <span className="text-green-600 font-black">{stats.percent}%</span>
                    <span className="text-slate-300">|</span>
                    <span>已学完 {stats.learnedCount} / {stats.totalCount} 篇</span>
                  </div>
                </div>

                {/* Wood bookshelves container */}
                <div className="space-y-12 px-2 md:px-6 mb-2">
                  {[
                    { title: "小学低年段课程 (一、二年级书架)", codes: ["L1上", "L1下", "L2上", "L2下"] },
                    { title: "小学中年段课程 (三、四年级书架)", codes: ["L3上", "L3下", "L4上", "L4下"] },
                    { title: "小学高年段课程 (五、六年级书架)", codes: ["L5上", "L5下", "L6上", "L6下"] }
                  ].map((shelf, shelfIdx) => (
                    <div key={shelfIdx} className="relative pb-6">
                      
                      {/* Shelf label banner */}
                      <div className="text-[10px] md:text-xs font-black text-amber-900 bg-amber-100/70 border border-amber-200 px-3 py-1 rounded-sm inline-block mb-6 tracking-wider">
                        ★ {shelf.title}
                      </div>

                      {/* Covers shelf row */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-10 justify-items-center relative z-10">
                        {shelf.codes.map(code => {
                          const gs = stats.gradeStats.find(g => g.code === code) || { learned: 0, total: 1, percent: 0 };
                          return (
                            <TextbookCover
                              key={code}
                              gradeCode={code}
                              learnedCount={gs.learned}
                              totalCount={gs.total}
                              progressPercent={gs.percent}
                              size="md"
                              onClick={() => handleGradeClick(code)}
                            />
                          );
                        })}
                      </div>

                      {/* Wooden shelf plank under this row */}
                      <div className="absolute -bottom-1.5 -left-4 -right-4 h-4.5 bg-gradient-to-b from-[#8f5e30] via-[#75471d] to-[#513012] rounded-xl shadow-[0_8px_16px_rgba(117,71,29,0.15)] z-2 pointer-events-none">
                        {/* Shimmer line and shadow */}
                        <div className="w-full h-[3px] bg-[#d39E5a]/30 absolute top-[1px]" />
                        <div className="w-full h-[1px] bg-black/40 absolute bottom-0" />
                      </div>

                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

          {/* ====================================================
              LEARNING DETAILS & LESSON INDEX VIEW
             ==================================================== */}
          {view === "detail" && (
            <motion.div
              key="detail"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex-1 flex flex-col md:flex-row gap-6 p-4 md:p-6"
            >
              
              {/* MOBILE TOGGLE BAR FOR SCREEN ADAPTATION */}
              <div className="md:hidden bg-white/40 backdrop-blur-md p-3 flex justify-between items-center border border-white/60 rounded-2xl mb-2 shadow-xs w-full">
                <button 
                  onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
                  className="flex items-center gap-1.5 text-green-700 font-bold text-xs bg-white/80 border border-slate-200 px-3.5 py-2 rounded-xl shadow-xs"
                >
                  <Menu className="w-4 h-4" />
                  <span>{mobileSidebarOpen ? "收起学习目录" : "展开学习目录"}</span>
                </button>

                <div className="text-xs text-slate-600 font-bold">
                  📖 当前: {activeLesson ? activeLesson.name : "选择课文"}
                </div>
              </div>

              {/* ----------------------------------------------------
                  THREE LEVEL SIDEBAR (COLLAPSIBLE DRAWER & SEARCH)
                 ---------------------------------------------------- */}
              <aside 
                className={`
                  ${mobileSidebarOpen ? "block" : "hidden"} 
                  md:block w-full md:w-80 bg-white/60 backdrop-blur-xl border border-white/80 rounded-[2rem] shadow-xl shadow-blue-500/5 p-2 flex flex-col h-[calc(100vh-140px)] md:h-auto overflow-hidden shrink-0 z-10
                `}
              >
                {/* Search input header */}
                <div className="p-4 flex flex-col gap-3 shrink-0 bg-transparent">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="搜索课文、知识点..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-8 py-2.5 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-400 focus:border-transparent outline-hidden text-xs transition-all text-slate-800 font-bold placeholder-slate-400"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery("")}
                        className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-bold">
                      {searchQuery ? `搜到 ${textbooks.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.points.toLowerCase().includes(searchQuery.toLowerCase())).length} 篇课文` : `共 315 篇部编课文`}
                    </span>
                    <button 
                      onClick={exportUnlearnedCSV}
                      className="inline-flex items-center gap-1 text-[11px] text-orange-600 bg-white/60 hover:bg-white px-2.5 py-1 rounded-lg transition-colors border border-slate-200 shadow-xs cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>导出未学</span>
                    </button>
                  </div>

                  {/* Sidebar Visual Toggles */}
                  {!searchQuery && (
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-100/80 p-1 rounded-xl mt-1">
                      <button
                        onClick={() => setSidebarMode("bookshelf")}
                        className={`py-1.5 text-[11px] font-extrabold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${sidebarMode === "bookshelf" ? "bg-white text-slate-800 shadow-xs" : "text-slate-400 hover:text-slate-600"}`}
                      >
                        <Library className="w-3.5 h-3.5 text-amber-600" />
                        <span>📚 图文书架</span>
                      </button>
                      <button
                        onClick={() => setSidebarMode("accordion")}
                        className={`py-1.5 text-[11px] font-extrabold rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer ${sidebarMode === "accordion" ? "bg-white text-slate-800 shadow-xs" : "text-slate-400 hover:text-slate-500"}`}
                      >
                        <Menu className="w-3.5 h-3.5 text-green-600" />
                        <span>📝 大纲列表</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Main Content Area in Sidebar */}
                <div className="flex-1 overflow-y-auto px-2 pb-6 min-h-0 flex flex-col">
                  {searchQuery ? (
                    /* Search results view */
                    <div className="space-y-1">
                      <div className="px-2 py-1.5 text-[10px] font-bold text-slate-400">
                        🔍 搜索 "{searchQuery}" 的结果：
                      </div>
                      {textbooks.filter(t => 
                        t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        t.points.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.category.toLowerCase().includes(searchQuery.toLowerCase())
                      ).map(lesson => {
                        const isChecked = !!learnedMap[lesson.id];
                        const isSelected = selectedLessonId === lesson.id;
                        
                        let badgeColor = "bg-green-100 text-green-800";
                        if (lesson.category === "阅读") badgeColor = "bg-blue-105 text-blue-800 font-bold";
                        else if (lesson.category === "习作") badgeColor = "bg-orange-105 text-orange-900 font-bold";
                        else if (lesson.category === "综合性学习") badgeColor = "bg-purple-100 text-purple-800 font-bold";

                        return (
                          <div 
                            key={lesson.id}
                            onClick={() => {
                              setSelectedLessonId(lesson.id);
                              setMobileSidebarOpen(false);
                            }}
                            className={`
                              group flex items-center justify-between px-2.5 py-2.5 rounded-xl text-slate-755 transition-all text-xs cursor-pointer mb-1
                              ${isSelected ? "bg-green-500/10 text-green-800 font-bold border-l-3 border-green-500 shadow-xs" : "bg-white/40 hover:bg-white/80"}
                            `}
                          >
                            <div className="flex flex-col min-w-0 flex-1 pr-2">
                              <span className={`truncate font-extrabold text-slate-800 ${isChecked ? "text-slate-400 line-through decoration-green-300" : ""}`}>
                                {lesson.name}
                              </span>
                              <span className="text-[10px] text-slate-400 mt-0.5 font-bold">
                                {GRADE_MAP[lesson.grade]} • 第 {lesson.unit} 单元
                              </span>
                            </div>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-md shrink-0 font-extrabold ${badgeColor}`}>
                              {lesson.category}
                            </span>
                          </div>
                        );
                      })}
                      {textbooks.filter(t => 
                        t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                        t.points.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        t.category.toLowerCase().includes(searchQuery.toLowerCase())
                      ).length === 0 && (
                        <div className="text-center py-8 text-xs text-slate-400">
                          没有找到符合条件的课文
                        </div>
                      )}
                    </div>
                  ) : sidebarMode === "bookshelf" ? (
                    /* BOOKSHELF MODE */
                    selectedGradeInSidebar === null ? (
                      /* Display miniature digital bookshelf */
                      <div className="space-y-4 pt-1 pr-1.5 flex-1 select-none">
                        {[
                          { title: "一年级航道", codes: ["L1上", "L1下"] },
                          { title: "二年级航道", codes: ["L2上", "L2下"] },
                          { title: "三年级航道", codes: ["L3上", "L3下"] },
                          { title: "四年级航道", codes: ["L4上", "L4下"] },
                          { title: "五年级航道", codes: ["L5上", "L5下"] },
                          { title: "六年级航道", codes: ["L6上", "L6下"] }
                        ].map((row, rowIdx) => (
                          <div key={rowIdx} className="relative pb-5 pt-1">
                            <span className="text-[9px] font-black text-amber-900 bg-amber-100/80 px-2 py-0.2 rounded-md mb-2.5 inline-block">
                              ★ {row.title}
                            </span>
                            <div className="grid grid-cols-2 gap-4 relative z-10 justify-items-center">
                              {row.codes.map(code => {
                                const gs = stats.gradeStats.find(g => g.code === code) || { learned: 0, total: 1, percent: 0 };
                                return (
                                  <TextbookCover
                                    key={code}
                                    gradeCode={code}
                                    learnedCount={gs.learned}
                                    totalCount={gs.total}
                                    progressPercent={gs.percent}
                                    size="sm"
                                    onClick={() => setSelectedGradeInSidebar(code)}
                                  />
                                );
                              })}
                            </div>
                            
                            {/* Realistic wooden shelf plank in the sidebar */}
                            <div className="absolute -bottom-1 -left-2 -right-2 h-4 bg-gradient-to-b from-[#8f5e30] to-[#513012] rounded-md shadow-xs z-2 pointer-events-none">
                              <div className="w-full h-[2px] bg-[#d39E5a]/30 absolute top-[1px]" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* Focus on single selected textbook list */
                      <div className="space-y-3.5 pr-1">
                        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/55">
                          <button
                            onClick={() => setSelectedGradeInSidebar(null)}
                            className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-black text-amber-900 bg-amber-50 border border-amber-200 rounded-xl hover:bg-amber-100 transition-colors shadow-xs cursor-pointer"
                          >
                            ← 返回书架
                          </button>
                          <div className="text-[11px] font-bold text-slate-500">
                            正在学习: <span className="text-slate-800 font-extrabold">{GRADE_MAP[selectedGradeInSidebar]}</span>
                          </div>
                        </div>

                        {(() => {
                          const unitsRecord = sortedAndFilteredTree.tree[selectedGradeInSidebar] || {};
                          const unitsKeys = Object.keys(unitsRecord).sort((a,b) => (parseInt(a) || 0) - (parseInt(b) || 0));

                          if (unitsKeys.length === 0) {
                            return (
                              <div className="text-center py-8 text-slate-400 text-[11px]">
                                暂无本学期相关教材知识点大纲
                              </div>
                            );
                          }

                          return (
                            <div className="space-y-3">
                              {unitsKeys.map(unitNum => {
                                const lessonsList = unitsRecord[unitNum] || [];
                                const unitKey = `${selectedGradeInSidebar}-${unitNum}`;
                                const isUnitExpanded = !!expandedUnits[unitKey];
                                
                                const unitLearned = lessonsList.filter(l => learnedMap[l.id]).length;
                                const unitTotal = lessonsList.length;

                                return (
                                  <div key={unitKey} className="border border-slate-200/50 rounded-2xl bg-white/45 overflow-hidden shadow-2xs">
                                    {/* Unit header */}
                                    <div 
                                      onClick={() => setExpandedUnits(prev => ({ ...prev, [unitKey]: !prev[unitKey] }))}
                                      className="flex items-center justify-between px-3 py-2 cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors"
                                    >
                                      <span className="text-[11px] font-extrabold text-slate-700">第 {unitNum} 单元</span>
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] font-bold text-green-700 bg-green-100/50 px-1.5 py-0.2 rounded-sm">
                                          已学 {unitLearned}/{unitTotal}
                                        </span>
                                        {isUnitExpanded ? (
                                          <ChevronDown className="w-3 h-3 text-slate-400" />
                                        ) : (
                                          <ChevronRight className="w-3 h-3 text-slate-400" />
                                        )}
                                      </div>
                                    </div>

                                    {/* Lessons List inside this unit */}
                                    {isUnitExpanded && (
                                      <div className="p-1 space-y-1 bg-white/30 backdrop-blur-3xl">
                                        {lessonsList.map(lesson => {
                                          const isChecked = !!learnedMap[lesson.id];
                                          const isSelected = selectedLessonId === lesson.id;
                                          
                                          let badgeColor = "bg-green-100 text-green-800";
                                          if (lesson.category === "阅读") badgeColor = "bg-blue-100 text-blue-800 font-bold";
                                          else if (lesson.category === "习作") badgeColor = "bg-orange-100 text-orange-900 font-bold";
                                          else if (lesson.category === "综合性学习") badgeColor = "bg-purple-100 text-purple-800 font-bold";

                                          return (
                                            <div 
                                              key={lesson.id}
                                              className={`
                                                group flex items-center justify-between px-2.5 py-2 rounded-xl text-slate-750 transition-all text-xs cursor-pointer
                                                ${isSelected ? "bg-green-500/10 text-green-800 font-extrabold border-l-3 border-green-500 shadow-xs" : "bg-white/40 hover:bg-white/80"}
                                              `}
                                            >
                                              <div className="flex-1 flex items-center gap-2 cursor-pointer min-w-0" onClick={() => {
                                                setSelectedLessonId(lesson.id);
                                                setMobileSidebarOpen(false);
                                              }}>
                                                <motion.div 
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleLearned(lesson.id);
                                                  }}
                                                  whileTap={{ scale: 0.8 }}
                                                  className={`
                                                    w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors
                                                    ${isChecked ? "bg-green-500 border-green-500 text-white" : "border-slate-300 hover:border-green-400 bg-white/90"}
                                                  `}
                                                >
                                                  {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                                </motion.div>

                                                <span className={`truncate ${isChecked ? "text-slate-400 line-through decoration-green-300" : "text-slate-700"} ${isSelected ? "text-green-850 font-black" : ""}`}>
                                                  {lesson.name}
                                                </span>
                                              </div>

                                              <span className={`text-[9px] px-1.5 py-0.5 rounded-md shrink-0 font-extrabold ${badgeColor}`}>
                                                {lesson.category.charAt(0)}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>
                    )
                  ) : (
                    /* THE RETRO ACCORDION GRADE LIST FOR ENRICHED SEARCH/REVERT COMPATIBILITY */
                    <div className="space-y-2">
                      {sortedAndFilteredTree.orderedGrades.map((gradeCode) => {
                        const gradeName = GRADE_MAP[gradeCode] || gradeCode;
                        const isGradeExpanded = !!expandedGrades[gradeCode];
                        const unitsRecord = sortedAndFilteredTree.tree[gradeCode] || {};
                        const unitsKeys = Object.keys(unitsRecord).sort((a,b) => (parseInt(a) || 0) - (parseInt(b) || 0));

                        const gradeLessons = textbooks.filter(t => t.grade === gradeCode);
                        const gradeLearned = gradeLessons.filter(t => learnedMap[t.id]).length;
                        const gradeTotal = gradeLessons.length;

                        return (
                          <div key={gradeCode} className="border border-slate-150 rounded-2xl overflow-hidden bg-white/40 shadow-xs hover:shadow-sm transition-all pb-1">
                            {/* Grade toggle */}
                            <div 
                              onClick={() => setExpandedGrades(prev => ({ ...prev, [gradeCode]: !prev[gradeCode] }))}
                              className={`flex items-center justify-between px-3.5 py-3 cursor-pointer hover:bg-white/80 transition-colors select-none ${isGradeExpanded ? "bg-green-500/10 text-green-700 font-bold" : ""}`}
                            >
                              <div className="flex items-center gap-2">
                                <GraduationCap className={`w-4 h-4 ${gradeLearned === gradeTotal ? "text-green-500" : "text-slate-400"}`} />
                                <span className="text-xs font-bold text-slate-700">{gradeName}</span>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-500 bg-white/80 px-1.5 py-0.5 rounded-full font-bold">
                                  {gradeLearned}/{gradeTotal}
                                </span>
                                {isGradeExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </div>
                            </div>

                            {/* Accordion units stream */}
                            {isGradeExpanded && (
                              <div className="bg-white/10 border-t border-slate-100 pl-3 pr-2 py-2 space-y-2">
                                {unitsKeys.map(unitNum => {
                                  const unitKey = `${gradeCode}-${unitNum}`;
                                  const isUnitExpanded = !!expandedUnits[unitKey];
                                  const lessonsList = unitsRecord[unitNum] || [];

                                  const unitLearned = lessonsList.filter(l => learnedMap[l.id]).length;
                                  const unitTotal = lessonsList.length;

                                  return (
                                    <div key={unitNum} className="border border-slate-100 rounded-xl overflow-hidden bg-white/40 hover:bg-white/60 transition-colors">
                                      {/* Unit selection */}
                                      <div 
                                        onClick={() => setExpandedUnits(prev => ({ ...prev, [unitKey]: !prev[unitKey] }))}
                                        className="flex items-center justify-between px-3 py-2 cursor-pointer transition-colors"
                                      >
                                        <div className="flex items-center gap-1.5">
                                          <Library className="w-3.5 h-3.5 text-green-500/70" />
                                          <span className="text-[11px] font-bold text-slate-600">第 {unitNum} 单元</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="text-[9px] text-green-700 font-bold bg-green-100/60 px-1.5 py-0.2 rounded-sm">
                                            {unitLearned}/{unitTotal}
                                          </span>
                                          {isUnitExpanded ? (
                                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                          ) : (
                                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                                          )}
                                        </div>
                                      </div>

                                      {/* Lesson items */}
                                      {isUnitExpanded && (
                                        <div className="border-t border-slate-100 p-1.5 space-y-1 bg-white/30 backdrop-blur-xs">
                                          {lessonsList.map(lesson => {
                                            const isChecked = !!learnedMap[lesson.id];
                                            const isSelected = selectedLessonId === lesson.id;
                                            
                                            let badgeColor = "bg-green-100 text-green-800";
                                            if (lesson.category === "阅读") badgeColor = "bg-blue-100 text-blue-800 font-bold";
                                            else if (lesson.category === "习作") badgeColor = "bg-orange-100 text-orange-850 font-bold";
                                            else if (lesson.category === "综合性学习") badgeColor = "bg-purple-100 text-purple-800 font-bold";

                                            return (
                                              <div 
                                                key={lesson.id}
                                                className={`
                                                  group flex items-center justify-between px-2.5 py-2 rounded-xl text-slate-750 transition-all text-xs cursor-pointer
                                                  ${isSelected ? "bg-green-500/10 text-green-800 font-bold border-l-3 border-green-500 shadow-xs" : "bg-white/40 hover:bg-white/80"}
                                                `}
                                              >
                                                <div className="flex-1 flex items-center gap-2 cursor-pointer min-w-0" onClick={() => {
                                                    setSelectedLessonId(lesson.id);
                                                    setMobileSidebarOpen(false);
                                                }}>
                                                  <motion.div 
                                                    onClick={(e) => {
                                                      e.stopPropagation();
                                                      toggleLearned(lesson.id);
                                                    }}
                                                    whileTap={{ scale: 0.8 }}
                                                    className={`
                                                      w-4.5 h-4.5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-colors
                                                      ${isChecked ? "bg-green-500 border-green-500 text-white" : "border-slate-300 hover:border-green-400 bg-white/80"}
                                                    `}
                                                  >
                                                    {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                                                  </motion.div>

                                                  <span className={`truncate ${isChecked ? "text-slate-400 line-through decoration-green-300" : "text-slate-700"} ${isSelected ? "text-green-800 font-extrabold" : ""}`}>
                                                    {lesson.name}
                                                  </span>
                                                </div>

                                                <span className={`text-[9px] px-1.5 py-0.5 rounded-md shrink-0 font-extrabold ${badgeColor}`}>
                                                  {lesson.category.charAt(0)}
                                                </span>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </aside>

              {/* ----------------------------------------------------
                  CONTENT PANEL (IFRAME SCREEN INTEGRATION)
                 ---------------------------------------------------- */}
              <section className="flex-1 p-0 md:p-2 flex flex-col gap-6 overflow-y-auto">
                
                {/* Active selection info header */}
                {activeLesson && selectedGradeInSidebar !== null && (
                  <div className="bg-white/60 backdrop-blur-md p-5 rounded-[2rem] border border-white/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl shadow-green-500/5">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className="text-[10px] bg-slate-200/60 text-slate-700 px-2.5 py-0.5 rounded-lg font-bold">
                          {activeLesson.gradeName}
                        </span>
                        <span className="text-[10px] bg-green-100/60 text-green-800 px-2.5 py-0.5 rounded-lg font-bold">
                          第 {activeLesson.unit} 单元 
                        </span>
                        <span className="text-[10px] bg-sky-100/60 text-sky-800 px-2.5 py-0.5 rounded-lg font-bold">
                          {activeLesson.category}
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-[#1e293b] flex items-center gap-2">
                        <span>{activeLesson.name}</span>
                        <span className="text-xs font-mono text-slate-400 font-normal">({activeLesson.pinYin})</span>
                      </h2>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto self-stretch sm:self-auto justify-between sm:justify-start">
                      
                      {/* Check learned status giant checkbox button */}
                      <button 
                        id="toggle-learned-hero-btn"
                        onClick={() => toggleLearned(activeLesson.id)}
                        className={`
                          flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs transition-all shadow-md cursor-pointer
                          ${learnedMap[activeLesson.id] 
                            ? "bg-green-500 text-white hover:bg-green-600 shadow-lg shadow-green-500/25" 
                            : "bg-white/80 hover:bg-white text-slate-700 border border-slate-200"}`}
                      >
                        <CheckCircle className={`w-4.5 h-4.5 ${learnedMap[activeLesson.id] ? "text-white animate-bounce" : "text-slate-400"}`} />
                        <span>{learnedMap[activeLesson.id] ? "已学完这一课" : "标记为已学"}</span>
                      </button>

                      <button 
                        id="export-lessons-btn"
                        title="导出未学课文清单"
                        onClick={exportUnlearnedCSV}
                        className="p-3 rounded-2xl text-orange-600 bg-white/80 hover:bg-white border border-slate-200 shadow-xs cursor-pointer"
                      >
                        <Download className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Iframe stage viewport container */}
                <div className="flex-1 bg-white/60 backdrop-blur-md rounded-[2.5rem] overflow-hidden border border-white/80 shadow-xl shadow-blue-500/5 relative flex flex-col min-h-[500px]">
                  
                  {/* Absolute fading loading screen for transitions */}
                  {iframeLoading && (
                    <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center z-20">
                      <div className="w-10 h-10 border-4 border-emerald-100 border-t-emerald-500 rounded-full animate-spin mb-3" />
                      <p className="text-xs text-emerald-700 font-semibold mb-0.5">正在加载教材大纲...</p>
                      <p className="text-[10px] text-slate-400">小学语文名师团队知识点同步</p>
                    </div>
                  )}

                  {/* Textbook Dynamic html load relative iframe target */}
                  {activeLesson && selectedGradeInSidebar !== null ? (
                    <iframe 
                      id="knowledge-view-iframe"
                      src={`./knowledge/${encodeURIComponent(activeLesson.name)}.html`}
                      className="w-full flex-1 border-0"
                      title={activeLesson.name}
                    />
                  ) : (
                    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-220px)] md:max-h-none select-none bg-gradient-to-b from-amber-50/20 via-white/40 to-orange-50/10">
                      <div className="text-center mb-8 shrink-0">
                        <div className="inline-flex items-center gap-1.5 text-green-700 font-bold text-xs bg-green-100 rounded-lg px-3 py-1 mb-2.5">
                          <Sparkles className="w-4 h-4 animate-pulse text-amber-500" />
                          <span>部编版自学系统</span>
                        </div>
                        <h3 className="text-lg md:text-xl font-black text-slate-800 tracking-tight flex items-center justify-center gap-2">
                          <BookOpen className="w-5 h-5 text-emerald-500" />
                          <span>部编人教版 • 12册语文电子课本选集</span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5">点击您想学习的任意一册书，即可立刻解锁课文、古诗、习作大纲与名家教案</p>
                      </div>

                      <div className="space-y-12 px-2 md:px-4 mb-4 flex-1">
                        {[
                          { title: "小学低年段课程 (一、二年级书架)", codes: ["L1上", "L1下", "L2上", "L2下"] },
                          { title: "小学中年段课程 (三、四年级书架)", codes: ["L3上", "L3下", "L4上", "L4下"] },
                          { title: "小学高年段课程 (五、六年级书架)", codes: ["L5上", "L5下", "L6上", "L6下"] }
                        ].map((shelf, shelfIdx) => (
                          <div key={shelfIdx} className="relative pb-6">
                            <div className="text-[10px] md:text-xs font-black text-amber-900 bg-amber-100/70 border border-amber-200 px-3 py-1 rounded-sm inline-block mb-6 tracking-wider">
                              ★ {shelf.title}
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-8 justify-items-center relative z-10">
                              {shelf.codes.map(code => {
                                const gs = stats.gradeStats.find(g => g.code === code) || { learned: 0, total: 1, percent: 0 };
                                return (
                                  <TextbookCover
                                    key={code}
                                    gradeCode={code}
                                    learnedCount={gs.learned}
                                    totalCount={gs.total}
                                    progressPercent={gs.percent}
                                    size="md"
                                    onClick={() => handleGradeClick(code)}
                                  />
                                );
                              })}
                            </div>

                            {/* Wooden shelf plank */}
                            <div className="absolute -bottom-1.5 -left-4 -right-4 h-4.5 bg-gradient-to-b from-[#8f5e30] via-[#75471d] to-[#513012] rounded-xl shadow-[0_8px_16px_rgba(117,71,29,0.15)] z-2 pointer-events-none">
                              <div className="w-full h-[3px] bg-[#d39E5a]/30 absolute top-[1px]" />
                              <div className="w-full h-[1px] bg-black/40 absolute bottom-0" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

              </section>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* ----------------------------------------------------
          COOP STATS FOOTER BAR
         ---------------------------------------------------- */}
      <footer className="shrink-0 bg-white/40 backdrop-blur-md border border-white/60 rounded-[2.5rem] p-6 text-center text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-7xl w-[92%] sm:w-full mx-auto my-6 shadow-xl shadow-green-500/5">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4.5 h-4.5 text-green-500" />
          <span className="font-bold">部编版小学语文1-6年级315篇课文自学云平台</span>
        </div>
        <div className="font-bold text-slate-500 text-center sm:text-right">
          <span>已学比率 {stats.learnedCount}/{stats.totalCount} 篇 ({stats.percent}%) • 本地加密级存储，实时同步</span>
        </div>
      </footer>

    </div>
  );
}
