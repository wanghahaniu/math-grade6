// DIY 拍照识题 → 自动生成交互动画模块（支持熟人口令中转模式 & Gemini 直连模式）
(function () {
  // 已绑定自定义域名，国内手机/微信免梯子直连！
  const DEFAULT_PROXY_URL = 'https://api.kym6.com';
  const STORAGE_KEY_PROBLEMS = 'kangyi_math_diy_problems_v1';
  const STORAGE_KEY_CONFIG = 'kangyi_math_diy_config_v1';
  const STORAGE_KEY_OWNERS = 'kangyi_math_owned_tokens_v1';

  function loadOwnerTokens() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY_OWNERS) || '{}'); } catch { return {}; }
  }
  function saveOwnerToken(id, token) {
    const map = loadOwnerTokens();
    map[id] = token;
    localStorage.setItem(STORAGE_KEY_OWNERS, JSON.stringify(map));
  }

  const SYSTEM_PROMPT = `你是小学六年级数学动画老师，擅长把抽象难题拆解成孩子一看就懂的分步交互动画与大白话讲解。
请仔细阅读用户提供的题目图片（或文字），严格返回合法的 JSON（不要输出 Markdown 代码块标记以外的多余说明），格式如下：
{
  "title": "简短标题（6~12字）",
  "category": "题型分类（如：分数应用题 / 行程问题 / 工程问题 / 圆与扇形 / 浓度利润 / 数论与进制 / 假设思想）",
  "icon": "1个贴切emoji",
  "accent": "#2563eb 或 #ea580c 或 #7c3aed 或 #0d9488",
  "accentBg": "#eff6ff 或 #fff7ed 或 #f5f3ff 或 #f0fdfa",
  "summary": "一句话概括题目亮点（15~28字）",
  "problemHtml": "完整逐字还原原题文字，可用 <b> 和 <span class='hl-orange|hl-blue|hl-green|hl-red'> 高亮关键条件",
  "altMethod": {
    "title": "第二种思路标题（如：列方程法 / 巧算秒杀法）",
    "desc": "一句话说明第二种思路的好处",
    "steps": ["步骤1（纯中文和普通数学符号，严禁LaTeX）", "步骤2", "步骤3"]
  },
  "quiz": {
    "question": "一道同类变式小测题（改变数字或场景，考验孩子是否真正掌握）",
    "answer": "标准数字答案（只写纯数字，如 36.48 或 60）",
    "unit": "单位（如 cm² 或 件，无单位留空）",
    "hint": "答错时给孩子的简短引导提示",
    "explain": "一句话讲清变式题的解法和验算"
  },
  "steps": [
    {
      "pill": "1. 简短步骤名（4~7字）",
      "stageTitle": "动画舞台顶部标题",
      "stageHint": "一句简短的观察提示",
      "badge": "第 1 步 / 共 N 步 · 本步主题",
      "heading": "大白话小标题",
      "talk": "说人话的生动讲解，可用 <strong>、<br> 和 <span class='hl-orange|hl-blue|hl-green|hl-red'>",
      "speech": "适合语音朗读的纯中文口语（不含HTML标签）",
      "formulas": ["算式1（可用 <span class='hl-orange|hl-blue|hl-green'> 高亮）"],
      "tip": "💡 <strong>小窍门</strong>：一句大白话总结或避坑提醒",
      "svg": "仅包含 SVG 内部元素（不要写外层 <svg> 标签），坐标严格在 0..760 x 0..490 范围内。必须包含清晰背景 <rect x='0' y='0' width='760' height='490' rx='16' fill='#fafcff'/>、醒目中文标注、配色柔和的图形/线段图/几何图形，可对元素加 class='fade-in' 或 class='pop-in' 或 class='spray-circle' 实现入场动画。严禁使用 <script> 或 on* 事件。"
    }
  ]
}
要求：
1. 【数学 100% 精准】必须先在草稿中逐步严格推导并验算最终答案（特别注意几何题中每个圆/扇形的“圆心到底是哪个点、半径到底是多少”、重叠区域怎么拆分），严禁跳步或凭感觉估算！
2. 【SVG 几何 100% 精准】画几何图时，必须先建立统一像素坐标系（严格在 0..760 x 0..490 内），先精确算出每个顶点（如 A、B、C、D、O）的 (x, y) 坐标，所有线段、圆弧、扇形、阴影闭合路径必须严格共用同一套顶点坐标！阴影涂色区域必须与原题图片中的阴影位置、形状、边界 100% 一致（复杂差集阴影可用 SVG <mask> 或精确圆弧路径实现），严禁画错圆心、严禁出现错位悬空的线条！
3. 【严禁 LaTeX 代码】严禁在任何字段（包括 formulas、talk、problemHtml、svg）里使用 LaTeX 代码！绝对不要输出 \\frac、\\times、\\div、\\pi、\\text、\\triangle、^2、S_{...} 或 $ 符号！请全部使用小学生能直接看懂的普通中文和数学符号：乘号用 ×、除号用 ÷、圆周率用 π、平方用 ²、立方用 ³、角度用 °、分数直接写 1/4 或 3/4、三角形写 △ADC、面积直接写“扇形面积”“阴影面积”。
4. 【一图多题支持】
   - 如果用户只要求讲其中某一道题（例如“只讲第5题”），必须精准核对题号，只解答那一道题，直接返回上面的单个 JSON 对象；严禁把其他题混进来或编造图中不存在的题。
   - 如果用户明确要求“多道题一起做 / 全部生成 / 讲第1、3、5题”，请返回包装格式：{"problems": [题目1对象, 题目2对象, ...]}，其中每个元素都严格遵循上面的单题 JSON 结构（每道题独立拥有标题、原题、分步动画、第二种思路和小测题），单次最多同时生成 5 道题。
5. 严格输出纯 JSON。`;

  function cleanMathText(str) {
    if (!str || typeof str !== 'string') return str || '';
    return str
      .replace(/\\+frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
      .replace(/\\+text\{([^{}]*)\}/g, '$1')
      .replace(/\\+mathrm\{([^{}]*)\}/g, '$1')
      .replace(/\\+times/g, '×')
      .replace(/\\+cdot/g, '×')
      .replace(/\\+div/g, '÷')
      .replace(/\\+pi/g, 'π')
      .replace(/\\+triangle/g, '△')
      .replace(/\\+angle/g, '∠')
      .replace(/\\+approx/g, '≈')
      .replace(/\\+neq/g, '≠')
      .replace(/\\+le/g, '≤')
      .replace(/\\+ge/g, '≥')
      .replace(/\\+pm/g, '±')
      .replace(/\\+circ/g, '°')
      .replace(/\^\{?2\}?/g, '²')
      .replace(/\^\{?3\}?/g, '³')
      .replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>')
      .replace(/\$([^$]+)\$/g, '$1')
      .replace(/\\+([a-zA-Z]+)/g, '')
      .replace(/\s{2,}/g, ' ');
  }

  function sanitizeSvg(raw) {
    if (!raw || typeof raw !== 'string') {
      return `<rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/><text x="380" y="245" text-anchor="middle" font-size="20" fill="#64748b">（本步暂无图示）</text>`;
    }
    let clean = raw
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript:/gi, '');
    // 如果模型不小心包了 <svg> 标签，剥掉外层
    clean = clean.replace(/^\s*<svg[^>]*>/i, '').replace(/<\/svg>\s*$/i, '');
    return clean;
  }

  function hydrateDiyProblem(raw, idxOffset) {
    const isCloud = !!raw.isCloudShared;
    let sourceLabel = '仅自己看 · DIY';
    if (raw.shareMode === 'named' && raw.author) sourceLabel = `🙋 ${raw.author} 分享`;
    else if (raw.shareMode === 'anon' || isCloud) sourceLabel = '🎭 热心家长 分享';
    return {
      id: raw.id || ('diy-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)),
      isDiy: !isCloud,
      isCloudShared: isCloud,
      canShare: true,
      originalImage: raw.originalImage || '',
      num: idxOffset,
      source: sourceLabel,
      title: raw.title || '自定义数学题',
      category: raw.category || 'DIY 题库',
      icon: raw.icon || '✨',
      accent: raw.accent || '#2563eb',
      accentBg: raw.accentBg || '#eff6ff',
      summary: raw.summary || '由 AI 根据题目自动生成的交互动画解析',
      viewBox: '0 0 760 490',
      problemHtml: cleanMathText(raw.problemHtml || '（未识别到原题文字）'),
      altMethod: raw.altMethod ? {
        title: cleanMathText(raw.altMethod.title || '第二种思路（巧算 / 方程法）'),
        desc: cleanMathText(raw.altMethod.desc || ''),
        steps: Array.isArray(raw.altMethod.steps) ? raw.altMethod.steps.map(cleanMathText) : []
      } : null,
      quiz: raw.quiz && raw.quiz.question ? {
        question: cleanMathText(raw.quiz.question),
        answer: String(raw.quiz.answer ?? '').trim(),
        unit: cleanMathText(raw.quiz.unit || ''),
        hint: cleanMathText(raw.quiz.hint || '再回顾一下主步骤里的核心公式试试！'),
        explain: cleanMathText(raw.quiz.explain || '')
      } : null,
      steps: (raw.steps || []).map((st, sIdx) => {
        const safeSvg = cleanMathText(sanitizeSvg(st.svg)).replace(/<\/?sub>/g, '');
        return {
          pill: cleanMathText(st.pill || `${sIdx + 1}. 第${sIdx + 1}步`),
          stageTitle: cleanMathText(st.stageTitle || '动画演示'),
          stageHint: cleanMathText(st.stageHint || '跟着步骤看懂思路'),
          badge: cleanMathText(st.badge || `第 ${sIdx + 1} 步 / 共 ${(raw.steps || []).length} 步`),
          heading: cleanMathText(st.heading || '分步解析'),
          talk: cleanMathText(st.talk || ''),
          speech: cleanMathText(st.speech || (st.heading || '')).replace(/<[^>]+>/g, ''),
          formulas: Array.isArray(st.formulas) ? st.formulas.map(cleanMathText) : [],
          tip: cleanMathText(st.tip || '💡 仔细观察图形和数字的对应关系！'),
          draw(svg) {
            svg.innerHTML = safeSvg;
          }
        };
      })
    };
  }

  function loadSavedRawProblems() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEY_PROBLEMS) || '[]');
      return Array.isArray(list) ? list : [];
    } catch { return []; }
  }

  function saveRawProblems(list) {
    localStorage.setItem(STORAGE_KEY_PROBLEMS, JSON.stringify(list));
  }

  function loadConfig() {
    try {
      const cfg = JSON.parse(localStorage.getItem(STORAGE_KEY_CONFIG) || '{}');
      // 自动将旧缓存中的 workers.dev 地址迁移到自定义域名，避免老设备继续走被墙域名
      if (cfg.proxyUrl && /math-diy\.tantud40\.workers\.dev/i.test(cfg.proxyUrl)) {
        cfg.proxyUrl = DEFAULT_PROXY_URL;
        localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(cfg));
      }
      return cfg;
    } catch { return {}; }
  }

  function saveConfig(cfg) {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(cfg));
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('读取图片失败'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
  }

  function isBlankCanvas(ctx, w, h) {
    try {
      const sample = ctx.getImageData(0, 0, Math.min(w, 200), Math.min(h, 200)).data;
      let minVal = 255, maxVal = 0;
      for (let i = 0; i < sample.length; i += 40) {
        const lum = (sample[i] + sample[i + 1] + sample[i + 2]) / 3;
        if (lum < minVal) minVal = lum;
        if (lum > maxVal) maxVal = lum;
        if (maxVal - minVal > 8) return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  async function compressImageToBase64(file, maxEdge = 1800) {
    const rawDataUrl = await readFileAsDataUrl(file);
    const mimeMatch = rawDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    const rawMime = mimeMatch ? mimeMatch[1] : (file.type || 'image/jpeg');
    const rawBase64 = rawDataUrl.split(',')[1] || '';

    // 1.5MB 以内的常见格式截图/照片直接原图发送：
    // 既 100% 避免手机微信 WebView 的 Canvas 黑屏/空白 Bug，又保留多题长图的文字最高清晰度
    const isStandardMime = /^image\/(jpeg|jpg|png|webp)$/i.test(rawMime);
    if (isStandardMime && file.size <= 1.5 * 1024 * 1024 && rawBase64.length > 0) {
      return {
        mimeType: rawMime === 'image/jpg' ? 'image/jpeg' : rawMime,
        base64: rawBase64,
        previewUrl: rawDataUrl
      };
    }

    // 超过 1.5MB 的超大原片再走 Canvas 压缩，并内置白底铺设 + 空白画布检测回退
    return new Promise((resolve) => {
      const img = new Image();
      img.onerror = () => resolve({ mimeType: rawMime, base64: rawBase64, previewUrl: rawDataUrl });
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (!width || !height) {
            return resolve({ mimeType: rawMime, base64: rawBase64, previewUrl: rawDataUrl });
          }
          if (width > maxEdge || height > maxEdge) {
            const scale = maxEdge / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          const b64 = dataUrl.split(',')[1] || '';
          // 若微信 WebView 渲染出纯黑/纯白空画布或异常过小，自动回退原图
          if (isBlankCanvas(ctx, width, height) || (file.size > 30000 && b64.length < 15000)) {
            return resolve({ mimeType: rawMime, base64: rawBase64, previewUrl: rawDataUrl });
          }
          resolve({
            mimeType: 'image/jpeg',
            base64: b64,
            previewUrl: dataUrl
          });
        } catch {
          resolve({ mimeType: rawMime, base64: rawBase64, previewUrl: rawDataUrl });
        }
      };
      img.src = rawDataUrl;
    });
  }

  function repairJsonString(jsonStr) {
    let out = '';
    let inString = false;
    for (let i = 0; i < jsonStr.length; i++) {
      const ch = jsonStr[i];
      const code = ch.charCodeAt(0);
      if (inString) {
        if (ch === '\\') {
          const next = jsonStr[i + 1];
          if (next === undefined) {
            out += '\\\\';
          } else if ('"\\/bfnrt'.includes(next)) {
            out += ch + next;
            i++;
          } else if (next === 'u' && /^[0-9a-fA-F]{4}$/.test(jsonStr.slice(i + 2, i + 6))) {
            out += jsonStr.slice(i, i + 6);
            i += 5;
          } else {
            // 非法反斜杠转义（如 \s, \', \a 等），自动补齐转义
            out += '\\\\' + next;
            i++;
          }
        } else if (ch === '"') {
          inString = false;
          out += ch;
        } else if (code < 0x20) {
          // 字符串内部出现未转义控制字符（如裸换行、回车、Tab 等）
          if (ch === '\n') out += '\\n';
          else if (ch === '\r') out += '\\r';
          else if (ch === '\t') out += '\\t';
          // 其余不可见控制字符直接忽略
        } else {
          out += ch;
        }
      } else {
        if (ch === '"') {
          inString = true;
        }
        out += ch;
      }
    }
    // 顺手清理对象/数组末尾多余的逗号
    return out.replace(/,\s*([}\]])/g, '$1');
  }

  function extractJsonFromText(text) {
    const trimmed = (text || '').trim();
    const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fence ? fence[1].trim() : trimmed;
    const objStart = candidate.indexOf('{');
    const arrStart = candidate.indexOf('[');
    let start = -1, end = -1;
    if (arrStart !== -1 && (objStart === -1 || arrStart < objStart)) {
      start = arrStart;
      end = candidate.lastIndexOf(']');
    } else if (objStart !== -1) {
      start = objStart;
      end = candidate.lastIndexOf('}');
    }
    if (start === -1 || end === -1 || end <= start) throw new Error('AI 返回内容不是标准 JSON，请重试');
    const slice = candidate.slice(start, end + 1);
    try {
      return JSON.parse(slice);
    } catch {
      const repaired = repairJsonString(slice);
      return JSON.parse(repaired);
    }
  }

  async function callGemini({ mode, proxyUrl, password, apiKey, model, imageData, extraText }) {
    const wantsBatch = /全部|所有|一起|都讲|都做|多道|每道|全做|全讲|、|,|，|和第|到第|至第/.test(extraText || '');
    const userPrompt = extraText
      ? (wantsBatch
          ? `请严格按照用户的要求，从图片（或文字）中精准识别对应的多道题目，并分别为每道题制作独立的分步交互动画！必须使用 {"problems": [题目1对象, 题目2对象, ...]} 格式返回（单次最多5道），严禁把多道题揉成一道，也严禁编造图片中不存在的题目！用户要求：${extraText}`
          : `请严格按照用户的补充要求，从图片（或文字）中精准定位指定的那一道题并制作交互动画，直接返回单个题目 JSON 对象。务必核对题号与题干完全一致，严禁编造图片中不存在的题目！用户补充说明/指定题号：${extraText}`)
      : '请识别图片中的小学数学难题（如果图中有多道题，优先解答画星标/圈出来的题，或最完整的那道题；严禁编造图片里没有的题目），并严格按要求输出单个题目的分步交互动画 JSON。';

    const parts = [{ text: SYSTEM_PROMPT + '\n\n' + userPrompt }];
    if (imageData) {
      parts.push({
        inlineData: { mimeType: imageData.mimeType, data: imageData.base64 }
      });
    }

    const payload = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.1,
        ...(wantsBatch ? { maxOutputTokens: 32768 } : {})
      }
    };

    async function doRequest(targetModel) {
      let resp;
      if (mode === 'proxy') {
        const url = (proxyUrl || DEFAULT_PROXY_URL).trim();
        if (!url) throw new Error('请先填写密码中转接口地址（Cloudflare Worker URL）');
        if (!password) throw new Error('请输入熟人访问密码');
        resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Access-Password': password
          },
          body: JSON.stringify({ model: targetModel, payload })
        });
      } else {
        if (!apiKey) throw new Error('请先填入你的 Gemini API Key');
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
        resp = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      const data = await resp.json().catch(() => ({}));
      return { ok: resp.ok, status: resp.status, data };
    }

    const primary = model || 'gemini-3.6-flash';
    let lastErr;
    for (let attempt = 0; attempt < 2; attempt++) {
      let res = await doRequest(primary);
      // 如果高精度模型偶发 503 拥堵或 404，自动降级到 gemini-3.5-flash-lite 保证可用
      if (!res.ok && (res.status === 503 || res.status === 404) && primary !== 'gemini-3.5-flash-lite') {
        res = await doRequest('gemini-3.5-flash-lite');
      }
      if (!res.ok) {
        const msg = res.data?.error?.message || res.data?.error || `请求失败（HTTP ${res.status}）`;
        throw new Error(msg);
      }

      const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('AI 未返回有效内容，请检查图片是否清晰后重试');
      try {
        return extractJsonFromText(text);
      } catch (e) {
        lastErr = e;
        // 若模型偶发输出格式损坏或被截断，静默自动重试一次
      }
    }
    throw lastErr;
  }

  // 把本地保存的 DIY 题目合并进 window.MATH_PROBLEMS
  function mergeSavedDiyIntoGlobal() {
    const base = window.MATH_PROBLEMS || [];
    const saved = loadSavedRawProblems();
    saved.forEach((raw, i) => {
      base.push(hydrateDiyProblem(raw, base.length + 1));
    });
    window.MATH_PROBLEMS = base;
  }

  function exportDiyProblem(id) {
    const raw = loadSavedRawProblems().find(p => p.id === id);
    if (!raw) { alert('未找到可导出的 DIY 题目'); return; }
    const blob = new Blob([JSON.stringify(raw, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    const safeName = (raw.title || '数学动画题').replace(/[\\/:*?"<>|]/g, '_');
    a.download = `${safeName}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function triggerImportDiyProblem() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const raw = JSON.parse(text);
        if (!raw || !Array.isArray(raw.steps) || raw.steps.length === 0) {
          throw new Error('文件格式不对，请选择从本题库导出的 .json 题目文件');
        }
        raw.id = 'diy-' + Date.now();
        const saved = loadSavedRawProblems();
        saved.push(raw);
        saveRawProblems(saved);
        const newIdx = window.MATH_PROBLEMS.length;
        window.MATH_PROBLEMS.push(hydrateDiyProblem(raw, newIdx + 1));
        if (typeof window.onDiyProblemsUpdated === 'function') {
          window.onDiyProblemsUpdated(newIdx);
        }
      } catch (e) {
        alert('导入失败：' + (e.message || e));
      }
    };
    input.click();
  }

  async function deleteDiyProblem(id) {
    const target = (window.MATH_PROBLEMS || []).find(p => p.id === id);
    if (!target) return;

    const isCloud = !!target.isCloudShared || (target.source && target.source.includes('分享'));
    if (!confirm(isCloud ? `确定要删除「${target.title}」吗？（将同时从家长公共题库中移除）` : `确定要删除本地题目「${target.title}」吗？`)) {
      return;
    }

    // 如果是已分享到云端的题，同步请求 Cloudflare Worker 删除
    if (isCloud && DEFAULT_PROXY_URL) {
      const owners = loadOwnerTokens();
      const ownerToken = owners[id] || '';
      const cfg = loadConfig();
      let pwd = cfg.password || '';
      if (!ownerToken && !pwd) {
        pwd = prompt('请输入管理员密码以删除此共享题：') || '';
        if (!pwd) return;
      }
      try {
        const base = DEFAULT_PROXY_URL.replace(/\/+$/, '');
        const resp = await fetch(base + '/shared', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'X-Access-Password': pwd
          },
          body: JSON.stringify({ id, ownerToken })
        });
        const res = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          if (resp.status === 403) {
            const retryPwd = prompt('仅分享人本人或管理员可删除，请输入管理员密码：') || '';
            if (!retryPwd) return;
            const r2 = await fetch(base + '/shared', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json', 'X-Access-Password': retryPwd },
              body: JSON.stringify({ id, ownerToken })
            });
            const d2 = await r2.json().catch(() => ({}));
            if (!r2.ok) { alert('删除失败：' + (d2.error || r2.status)); return; }
          } else {
            alert('云端删除失败：' + (res.error || resp.status));
            return;
          }
        }
      } catch (e) {
        alert('网络错误，云端删除失败：' + e.message);
        return;
      }
    }

    const saved = loadSavedRawProblems().filter(p => p.id !== id);
    saveRawProblems(saved);
    if (Array.isArray(window.__SHARED_RAW_LIST)) {
      window.__SHARED_RAW_LIST = window.__SHARED_RAW_LIST.filter(p => p.id !== id);
    }
    const idx = window.MATH_PROBLEMS.findIndex(p => p.id === id);
    if (idx !== -1) {
      window.MATH_PROBLEMS.splice(idx, 1);
      window.MATH_PROBLEMS.forEach((p, i) => { p.num = i + 1; });
      if (typeof window.onDiyProblemsUpdated === 'function') {
        window.onDiyProblemsUpdated(Math.max(0, idx - 1));
      }
    }
  }

  function injectModalAndStyles() {
    const style = document.createElement('style');
    style.textContent = `
      .diy-launch-btn {
        margin: 10px 12px 14px;
        padding: 12px 14px;
        border: none;
        border-radius: 14px;
        background: linear-gradient(135deg, #2563eb 0%, #7c3aed 100%);
        color: #fff;
        font-size: 14.5px;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 6px 18px rgba(37, 99, 235, 0.28);
        transition: transform .16s, box-shadow .16s;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }
      .diy-launch-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 22px rgba(37, 99, 235, 0.36); }
      .diy-del-btn {
        border: none;
        background: #fee2e2;
        color: #b91c1c;
        font-size: 11px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 6px;
        cursor: pointer;
      }
      .diy-del-btn:hover { background: #fecaca; }

      .diy-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.52);
        backdrop-filter: blur(3px);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        padding: 18px;
      }
      .diy-backdrop.open { display: flex; }
      .diy-modal {
        background: #fff;
        width: 100%;
        max-width: 560px;
        max-height: 90vh;
        border-radius: 22px;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.24);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .diy-head {
        padding: 16px 22px;
        border-bottom: 1px solid #e2e8f0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background: linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%);
      }
      .diy-head h3 { font-size: 18px; font-weight: 900; color: #0f172a; }
      .diy-close {
        border: none;
        background: #fff;
        width: 32px;
        height: 32px;
        border-radius: 999px;
        font-size: 18px;
        cursor: pointer;
        color: #475569;
      }
      .diy-body {
        padding: 18px 22px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .diy-dropzone {
        border: 2px dashed #93c5fd;
        background: #f8fbff;
        border-radius: 16px;
        padding: 18px;
        text-align: center;
        cursor: pointer;
        transition: all .18s;
      }
      .diy-dropzone:hover { border-color: #2563eb; background: #eff6ff; }
      .diy-dropzone img {
        max-height: 180px;
        max-width: 100%;
        border-radius: 10px;
        margin-top: 10px;
        border: 1px solid #e2e8f0;
      }
      .diy-field { display: flex; flex-direction: column; gap: 6px; }
      .diy-field label { font-size: 13px; font-weight: 800; color: #334155; }
      .diy-field input, .diy-field textarea, .diy-field select {
        width: 100%;
        border: 1.5px solid #cbd5e1;
        border-radius: 10px;
        padding: 9px 12px;
        font-size: 14px;
        font-family: inherit;
        outline: none;
      }
      .diy-field input:focus, .diy-field textarea:focus { border-color: #2563eb; }
      .diy-tabs { display: flex; gap: 8px; }
      .diy-tab {
        flex: 1;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1.5px solid #e2e8f0;
        background: #f8fafc;
        font-size: 13px;
        font-weight: 700;
        color: #475569;
        cursor: pointer;
      }
      .diy-tab.active {
        background: #eff6ff;
        border-color: #2563eb;
        color: #1d4ed8;
      }
      .diy-status {
        padding: 10px 13px;
        border-radius: 10px;
        font-size: 13.5px;
        line-height: 1.5;
        display: none;
      }
      .diy-status.info { display: block; background: #eff6ff; color: #1d4ed8; }
      .diy-status.err { display: block; background: #fef2f2; color: #b91c1c; }
      .diy-foot {
        padding: 14px 22px;
        border-top: 1px solid #e2e8f0;
        display: flex;
        justify-content: flex-end;
        gap: 10px;
      }
    `;
    document.head.appendChild(style);

    const modalHtml = `
      <div class="diy-backdrop" id="diyBackdrop">
        <div class="diy-modal">
          <div class="diy-head">
            <h3>📷 DIY 拍题自动生成动画</h3>
            <button class="diy-close" id="diyCloseBtn">✕</button>
          </div>
          <div class="diy-body">
            <div class="diy-dropzone" id="diyDropzone">
              <input type="file" id="diyFileInput" accept="image/*" style="display:none" />
              <div style="font-size:28px;margin-bottom:4px;">📸</div>
              <div style="font-size:14.5px;font-weight:800;color:#1d4ed8;">点击拍照 / 选择题目图片（也支持 Ctrl+V 粘贴截图）</div>
              <div style="font-size:12px;color:#64748b;margin-top:4px;">尽量拍清楚文字和图形，支持单题或多题截图</div>
              <img id="diyPreviewImg" style="display:none" alt="题目预览" />
            </div>

            <div class="diy-field">
              <label>✏️ 补充说明或直接粘贴题目文字（选填）</label>
              <textarea id="diyExtraText" rows="2" placeholder="例如：只讲第5题；或写“全部一起生成”/“讲第1、3、5题”（一次最多5道）；也可直接贴文字"></textarea>
            </div>

            <div class="diy-field">
              <label>📚 生成后是否沉淀到家长公共题库？（让其他家长也能查看历史题）</label>
              <div class="diy-tabs">
                <button type="button" class="diy-tab active" id="shareNamedBtn">🙋 实名分享</button>
                <button type="button" class="diy-tab" id="shareAnonBtn">🎭 匿名分享</button>
                <button type="button" class="diy-tab" id="sharePrivateBtn">🔒 仅自己看</button>
              </div>
              <input type="text" id="diyAuthorName" placeholder="填写你的署名（例如：康宜妈妈 / 乐乐爸爸）" style="margin-top:4px;" />
            </div>

            <div class="diy-field">
              <label>🔐 接口模式（配置会自动保存在本机浏览器）</label>
              <div class="diy-tabs">
                <button type="button" class="diy-tab active" id="tabProxy">🔑 熟人口令模式（推荐）</button>
                <button type="button" class="diy-tab" id="tabDirect">⚡ Gemini Key 直连</button>
              </div>
            </div>

            <div id="proxyFields" style="display:flex;flex-direction:column;gap:10px;">
              <div class="diy-field">
                <label>熟人访问密码</label>
                <input type="password" id="diyPassword" placeholder="输入群主设置的访问密码" />
              </div>
              <div class="diy-field" id="proxyUrlField">
                <label>安全中转地址（Cloudflare Worker URL）</label>
                <input type="text" id="diyProxyUrl" placeholder="例如：https://math-diy.你的名字.workers.dev" />
              </div>
            </div>

            <div class="diy-field">
              <label>🧠 模型精度选择（几何/难题推荐精准模式）</label>
              <select id="diyModel">
                <option value="gemini-3.6-flash">gemini-3.6-flash（推荐：几何推理更准，拥堵时自动降级）</option>
                <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite（极速，适合纯文字应用题）</option>
                <option value="gemini-3.8-flash">gemini-3.8-flash（深度推理）</option>
              </select>
            </div>

            <div id="directFields" style="display:none;flex-direction:column;gap:10px;">
              <div class="diy-field">
                <label>Gemini API Key（仅保存在你自己的浏览器本地）</label>
                <input type="password" id="diyApiKey" placeholder="以 AIza 开头的 Gemini API Key" />
              </div>
            </div>

          </div>
          <div class="diy-status" id="diyStatus" style="margin:0 22px 10px;"></div>
          <div class="diy-foot">
            <button class="btn btn-secondary" id="diyCancelBtn">取消</button>
            <button class="btn btn-primary" id="diySubmitBtn">🚀 识图并生成动画</button>
          </div>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);

    // Wire up modal behavior
    let selectedImage = null;
    let currentMode = 'proxy';
    let currentShareMode = 'named';
    const cfg = loadConfig();
    if (cfg.mode) currentMode = cfg.mode;
    if (cfg.shareMode) currentShareMode = cfg.shareMode;

    const backdrop = document.getElementById('diyBackdrop');
    const fileInput = document.getElementById('diyFileInput');
    const previewImg = document.getElementById('diyPreviewImg');
    const statusBox = document.getElementById('diyStatus');
    const submitBtn = document.getElementById('diySubmitBtn');

    document.getElementById('diyPassword').value = cfg.password || '';
    document.getElementById('diyProxyUrl').value = cfg.proxyUrl || DEFAULT_PROXY_URL;
    document.getElementById('diyApiKey').value = cfg.apiKey || '';
    document.getElementById('diyAuthorName').value = cfg.authorName || '';
    if (cfg.model) document.getElementById('diyModel').value = cfg.model;
    if (DEFAULT_PROXY_URL) {
      document.getElementById('proxyUrlField').style.display = 'none';
    }

    function setShareMode(sm) {
      currentShareMode = sm;
      document.getElementById('shareNamedBtn').classList.toggle('active', sm === 'named');
      document.getElementById('shareAnonBtn').classList.toggle('active', sm === 'anon');
      document.getElementById('sharePrivateBtn').classList.toggle('active', sm === 'private');
      document.getElementById('diyAuthorName').style.display = sm === 'named' ? 'block' : 'none';
    }
    setShareMode(currentShareMode);
    document.getElementById('shareNamedBtn').onclick = () => setShareMode('named');
    document.getElementById('shareAnonBtn').onclick = () => setShareMode('anon');
    document.getElementById('sharePrivateBtn').onclick = () => setShareMode('private');

    function setMode(m) {
      currentMode = m;
      document.getElementById('tabProxy').classList.toggle('active', m === 'proxy');
      document.getElementById('tabDirect').classList.toggle('active', m === 'direct');
      document.getElementById('proxyFields').style.display = m === 'proxy' ? 'flex' : 'none';
      document.getElementById('directFields').style.display = m === 'direct' ? 'flex' : 'none';
    }
    setMode(currentMode);

    document.getElementById('tabProxy').onclick = () => setMode('proxy');
    document.getElementById('tabDirect').onclick = () => setMode('direct');

    function setStatus(type, msg) {
      statusBox.className = 'diy-status ' + (type || '');
      statusBox.textContent = msg || '';
    }

    async function handleFile(file) {
      if (!file) return;
      try {
        setStatus('info', '正在读取并检测图片清晰度...');
        selectedImage = await compressImageToBase64(file);
        previewImg.src = selectedImage.previewUrl;
        previewImg.style.display = 'inline-block';
        await new Promise((res) => {
          if (previewImg.complete && previewImg.naturalWidth) return res();
          previewImg.onload = () => res();
          previewImg.onerror = () => res();
        });
        const w = previewImg.naturalWidth || 0;
        const h = previewImg.naturalHeight || 0;
        selectedImage.width = w;
        selectedImage.height = h;
        const kb = Math.round((selectedImage.base64.length * 0.75) / 1024);
        if (w > 0 && h > 0 && Math.max(w, h) < 400) {
          setStatus('err', `⚠️ 这张图片太模糊了（仅 ${w}×${h} 像素 / ${kb}KB，手机相册可能只传了缩略图），AI 根本看不清字！请在选图时左下角勾选「原图」，或在微信聊天里先点开「查看原图」保存后再上传。`);
        } else if (w > 0 && h > 0) {
          setStatus('info', `✅ 图片清晰度正常（${w}×${h} 像素，约 ${kb}KB），可以直接生成动画`);
        } else {
          setStatus('', '');
        }
      } catch (e) {
        setStatus('err', e.message);
      }
    }

    document.getElementById('diyDropzone').onclick = () => fileInput.click();
    fileInput.onchange = e => handleFile(e.target.files[0]);

    // Support Ctrl+V paste image when modal is open
    document.addEventListener('paste', e => {
      if (!backdrop.classList.contains('open')) return;
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          handleFile(item.getAsFile());
          break;
        }
      }
    });

    function closeModal() {
      backdrop.classList.remove('open');
      setStatus('', '');
    }
    document.getElementById('diyCloseBtn').onclick = closeModal;
    document.getElementById('diyCancelBtn').onclick = closeModal;

    submitBtn.onclick = async () => {
      const extraText = document.getElementById('diyExtraText').value.trim();
      if (!selectedImage && !extraText) {
        setStatus('err', '请先上传一张题目照片，或在下方粘贴题目文字！');
        return;
      }
      if (selectedImage && selectedImage.width && selectedImage.height && Math.max(selectedImage.width, selectedImage.height) < 320 && extraText.length < 15) {
        setStatus('err', `🚫 已拦截：当前图片仅为 ${selectedImage.width}×${selectedImage.height} 像素的马赛克缩略图，发给 AI 会胡乱编题！请重新选择高清原图（选图时勾选「原图」）。`);
        return;
      }
      const password = document.getElementById('diyPassword').value.trim();
      const proxyUrl = document.getElementById('diyProxyUrl').value.trim() || DEFAULT_PROXY_URL;
      const apiKey = document.getElementById('diyApiKey').value.trim();
      const model = document.getElementById('diyModel').value;
      const authorName = document.getElementById('diyAuthorName').value.trim();

      if (currentShareMode === 'named' && !authorName) {
        setStatus('err', '你选择了「实名分享」，请填一下署名（或改选「匿名分享」/「仅自己看」）');
        return;
      }

      saveConfig({ mode: currentMode, password, proxyUrl, apiKey, model, shareMode: currentShareMode, authorName });

      submitBtn.disabled = true;
      submitBtn.textContent = '⏳ AI 正在设计动画...';
      setStatus('info', '正在让 Gemini 读题、验算并绘制分步动画，通常需要 10~20 秒，请稍等...');

      try {
        const result = await callGemini({
          mode: currentMode,
          proxyUrl,
          password,
          apiKey,
          model,
          imageData: selectedImage,
          extraText
        });
        const rawList = Array.isArray(result)
          ? result
          : (Array.isArray(result?.problems) ? result.problems : [result]);
        const generatedList = rawList.filter(item => item && Array.isArray(item.steps) && item.steps.length > 0);
        if (generatedList.length === 0) {
          throw new Error('AI 未返回有效的动画步骤，请重试');
        }

        const saved = loadSavedRawProblems();
        const firstNewIdx = window.MATH_PROBLEMS.length;
        const baseTs = Date.now();

        for (let i = 0; i < generatedList.length; i++) {
          const generated = generatedList[i];
          generated.id = `diy-${baseTs}-${i}`;
          generated.ownerToken = 'own-' + Math.random().toString(36).slice(2) + (baseTs + i).toString(36);
          saveOwnerToken(generated.id, generated.ownerToken);
          generated.shareMode = currentShareMode;
          generated.author = currentShareMode === 'named' ? authorName : (currentShareMode === 'anon' ? '热心家长' : '');
          generated.createdAt = new Date(baseTs + i).toISOString();
          if (selectedImage && selectedImage.previewUrl) {
            generated.originalImage = selectedImage.previewUrl;
          }

          // 如果选择实名或匿名分享，自动同步沉淀到云端公共题库
          if ((currentShareMode === 'named' || currentShareMode === 'anon') && proxyUrl) {
            try {
              setStatus('info', generatedList.length > 1
                ? `已生成 ${generatedList.length} 道动画题！正在同步第 ${i + 1}/${generatedList.length} 题到公共题库...`
                : '动画已生成！正在同步沉淀到家长公共题库...');
              const base = proxyUrl.replace(/\/+$/, '');
              await fetch(base + '/shared', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'X-Access-Password': password
                },
                body: JSON.stringify(generated)
              });
            } catch (e) {
              console.warn('云端公共题库同步跳过:', e);
            }
          }

          saved.push(generated);
          window.MATH_PROBLEMS.push(hydrateDiyProblem(generated, window.MATH_PROBLEMS.length + 1));
        }

        saveRawProblems(saved);

        closeModal();
        // Reset inputs for next time
        selectedImage = null;
        previewImg.style.display = 'none';
        fileInput.value = '';
        document.getElementById('diyExtraText').value = '';

        if (typeof window.onDiyProblemsUpdated === 'function') {
          window.onDiyProblemsUpdated(firstNewIdx);
        }
        if (generatedList.length > 1) {
          setTimeout(() => {
            alert(`🎉 已一次性生成 ${generatedList.length} 道独立动画题！当前展示第 1 道，其余题目可在左侧「题库」列表依次切换学习。`);
          }, 120);
        }
      } catch (err) {
        setStatus('err', '生成失败：' + (err.message || err));
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '🚀 识图并生成动画';
      }
    };

    window.openDiyModal = () => backdrop.classList.add('open');
    window.deleteDiyProblem = deleteDiyProblem;
    window.exportDiyProblem = exportDiyProblem;
    window.triggerImportDiyProblem = triggerImportDiyProblem;
  }

  async function loadCloudSharedProblems() {
    if (!DEFAULT_PROXY_URL) return;
    try {
      const base = DEFAULT_PROXY_URL.replace(/\/+$/, '');
      const resp = await fetch(base + '/shared');
      if (!resp.ok) return;
      const list = await resp.json();
      if (!Array.isArray(list) || list.length === 0) return;
      window.__SHARED_RAW_LIST = list;
      const existingIds = new Set((window.MATH_PROBLEMS || []).map(p => p.id));
      let added = false;
      list.forEach(raw => {
        if (!raw || !raw.id || existingIds.has(raw.id)) return;
        raw.isCloudShared = true;
        window.MATH_PROBLEMS.push(hydrateDiyProblem(raw, window.MATH_PROBLEMS.length + 1));
        existingIds.add(raw.id);
        added = true;
      });
      if (added && typeof window.onCloudSharedLoaded === 'function') {
        window.onCloudSharedLoaded();
      }
    } catch {}
  }

  mergeSavedDiyIntoGlobal();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectModalAndStyles();
      loadCloudSharedProblems();
    });
  } else {
    injectModalAndStyles();
    loadCloudSharedProblems();
  }
})();
