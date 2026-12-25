/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { parseTextbooks, GRADE_MAP, CATEGORIES } from "./src/data/textbooks.js";

// Helper to sanitize filenames from browser requests
function sanitizeLessonName(filename: string): string {
  // e.g. "1 观潮.html" -> "1 观潮"
  let name = decodeURIComponent(filename);
  if (name.endsWith(".html")) {
    name = name.substring(0, name.length - 5);
  }
  return name.trim();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Let's parse textbook records so our dynamic endpoint can use it.
  const textbooks = parseTextbooks();

  // Dynamic endpoint to render the knowledge pages inside the iframe
  app.get("/knowledge/:filename", (req, res) => {
    const filename = req.params.filename;
    const decodedFilename = decodeURIComponent(filename);

    // Prioritize serving the actual uploaded file inside public/knowledge or dist/knowledge
    // Support aliases: e.g., "6 蝙蝠和雷达" <-> "6 夜间飞行的秘密"
    const candidates = [decodedFilename];
    if (decodedFilename === "6 蝙蝠和雷达.html") {
      candidates.push("6 夜间飞行的秘密.html");
    } else if (decodedFilename === "6 夜间飞行的秘密.html") {
      candidates.push("6 蝙蝠和雷达.html");
    } else if (decodedFilename === "3 现代诗二首：秋晚的江潮.html") {
      candidates.push("3 现代诗二首：秋晚的江上.html");
    } else if (decodedFilename === "3 现代诗二首：秋晚的江上.html") {
      candidates.push("3 现代诗二首：秋晚的江潮.html");
    }

    for (const cand of candidates) {
      const devPath = path.join(process.cwd(), "public", "knowledge", cand);
      const prodPath = path.join(process.cwd(), "dist", "knowledge", cand);
      const rootPath = path.join(process.cwd(), cand);

      if (fs.existsSync(devPath)) {
        return res.sendFile(devPath);
      } else if (fs.existsSync(prodPath)) {
        return res.sendFile(prodPath);
      } else if (fs.existsSync(rootPath)) {
        return res.sendFile(rootPath);
      }
    }

    const lessonName = sanitizeLessonName(filename);
    
    // Find the textbook matching this lesson name or lessonName substring
    let record = textbooks.find(
      t => t.name.toLowerCase() === lessonName.toLowerCase() || 
           t.name.toLowerCase().includes(lessonName.toLowerCase()) ||
           lessonName.toLowerCase().includes(t.name.toLowerCase())
    );

    // Dynamic fallback structure if the record wasn't found directly
    if (!record) {
      record = {
        id: "fallback",
        grade: "L1上",
        gradeName: "一年级上册",
        unit: "1",
        name: lessonName || "语文课文",
        category: "阅读",
        pinYin: "yǔ wén kè wén",
        points: "这是一篇经典的语文课文，请同步结合课本进行精读理解其内涵。"
      };
    }

    // Determine semantic color theme based on the textbook category
    // Primary: Green (#4caf50) / light blue, point: warmth
    let primaryColor = "#4caf50";
    let bgLight = "#f4fbf5";
    let borderTheme = "#c8e6c9";
    let textDark = "#1b5e20";
    let themeBadge = "识字与写字";

    if (record.category === "阅读") {
      primaryColor = "#2196f3"; // Blue
      bgLight = "#f4fafe";
      borderTheme = "#bbdefb";
      textDark = "#0d47a1";
      themeBadge = "精品阅读";
    } else if (record.category === "习作") {
      primaryColor = "#ff9800"; // Orange
      bgLight = "#fffdf7";
      borderTheme = "#ffe0b2";
      textDark = "#e65100";
      themeBadge = "妙笔生花";
    } else if (record.category === "综合性学习") {
      primaryColor = "#9c27b0"; // Purple
      bgLight = "#faf4fc";
      borderTheme = "#e1bee7";
      textDark = "#4a148c";
      themeBadge = "语文乐园";
    }

    // Generate beautiful child-friendly mock vocabulary cards
    const chars = record.name.replace(/^[0-9\s]+/, "").split("");
    const vocabularyList = chars.length > 0 
      ? chars.map(c => `
          <div class="vocab-card" style="border: 2px solid ${borderTheme}; background: white; border-radius: 12px; padding: 10px; text-align: center; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
            <div style="font-size: 24px; font-weight: bold; color: #222; margin-bottom: 4px;">${c}</div>
            <div style="font-size: 11px; color: #666; font-family: monospace;">拼音: ${record.pinYin.split(" ")[0] || "pīn"}</div>
            <div style="font-size: 11px; color: ${primaryColor}; font-weight: 500; margin-top: 4px;">部首/笔顺</div>
          </div>
        `).join("")
      : `<p style="color: #666; font-size: 14px;">基础生字认读见语文书后附表生字表。</p>`;

    // Generate the full structured visual HTML document
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${record.name} - 知识要点提前学</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans SC", sans-serif;
      background-color: ${bgLight};
      color: #333;
      margin: 0;
      padding: 20px;
      line-height: 1.6;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 20px;
      padding: 30px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.04);
      border: 1px solid rgba(0,0,0,0.02);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px dashed ${borderTheme};
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    .grade-badge {
      font-size: 13px;
      background-color: ${borderTheme};
      color: ${textDark};
      padding: 6px 14px;
      border-radius: 20px;
      font-weight: bold;
    }
    .title-area h1 {
      font-size: 28px;
      margin: 0 0 6px 0;
      color: #111;
      font-weight: 700;
    }
    .pinyin {
      font-size: 18px;
      color: #666;
      font-family: "Courier New", Courier, monospace;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    .category-badge {
      display: inline-block;
      font-size: 12px;
      background-color: ${primaryColor};
      color: white;
      padding: 4px 10px;
      border-radius: 8px;
      font-weight: 500;
    }
    .section-title {
      font-size: 18px;
      font-weight: bold;
      color: ${textDark};
      margin: 28px 0 14px 0;
      display: flex;
      align-items: center;
      border-left: 5px solid ${primaryColor};
      padding-left: 10px;
    }
    .content-box {
      background-color: ${bgLight};
      border-radius: 12px;
      padding: 16px 20px;
      margin-bottom: 20px;
      border-top: 3px solid ${primaryColor};
    }
    .vocab-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
      gap: 12px;
      margin-top: 10px;
    }
    .tip-bubble {
      background: #fff9db;
      border-radius: 12px;
      padding: 14px;
      border-left: 4px solid #fcc419;
      font-size: 14px;
      margin-top: 16px;
      color: #8f6b00;
    }
    .exercise-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 12px;
      font-size: 14px;
    }
    .exercise-num {
      background: ${primaryColor};
      color: white;
      min-width: 20px;
      height: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 10px;
      font-size: 11px;
      font-weight: bold;
      margin-top: 2px;
    }
    .exercise-text {
      flex: 1;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title-area">
        <h1>${record.name}</h1>
        <div class="pinyin">${record.pinYin}</div>
        <div class="category-badge">${themeBadge} • 知识点提前学</div>
      </div>
      <div class="grade-badge">${record.gradeName} • 第 ${record.unit} 单元</div>
    </div>

    <div class="section-title">🗺️ 核心预习目标 & 课文精解</div>
    <div class="content-box">
      <p style="margin: 0; line-height: 1.8; font-size: 15px; color: #333;">
        <strong>【预习提要】</strong>: ${record.points}
      </p>
      <div class="tip-bubble">
        <strong>💡 预习引导：</strong>本课生字较多，建议先进行指读练习，听课文配乐朗读录音2-3遍，划出不认识的生字，标出段落序号。
      </div>
    </div>

    <div class="section-title">✍️ 部编版同步生字加油站</div>
    <div class="vocab-grid">
      ${vocabularyList}
    </div>

    <div class="section-title">📝 预习思考题 (巩固自测)</div>
    <div class="content-box" style="border-top-color: #fcc419;">
      <div class="exercise-item">
        <div class="exercise-num">1</div>
        <div class="exercise-text"><strong>课文朗读：</strong>你能正确、流利、有感情地朗读课文吗？试着录音给爸爸妈妈听吧！</div>
      </div>
      <div class="exercise-item">
        <div class="exercise-num">2</div>
        <div class="exercise-text"><strong>理解感悟：</strong>本课告诉了我们什么道理，或者描绘了什么美丽的景象？可以用文中的词语来描述吗？</div>
      </div>
      <div class="exercise-item">
        <div class="exercise-num">3</div>
        <div class="exercise-text"><strong>字词默写：</strong>试着在汉语拼音本上本课生字描红3遍，并正确给生字口头组两个常用词组。</div>
      </div>
    </div>

    <div class="section-title">🎨 国学与实践拓展</div>
    <div style="background-color: #fff4e6; border-radius: 12px; padding: 16px; border: 1px solid #ffd8a8; font-size: 14px; color: #d9480f;">
      <strong>小学必备核心素养：</strong> 语文要素是“体会大自然的神奇”或“学习表达真情实感”。同学们可以画一幅关于课文内容的图画，或者在课后小练笔写1-2句自己的感想哦！
    </div>
  </div>
</body>
</html>`;
    
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  });

  // Serve static assets and Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
});
