// 面向家长的三种大众分享与导出方式：
// 1. 🔗 一键复制微信分享链接（gzip 压缩编码到 #share=...，点开直达动画）
// 2. 🌐 一键导出独立动态网页（单文件 .html，双击直接互动播放+语音朗读）
// 3. 🎬 一键录制高清教学小视频（1280×720 自动逐页渲染动画+讲解字幕）

(function () {
  function toBase64Url(uint8) {
    let bin = '';
    for (let i = 0; i < uint8.length; i++) bin += String.fromCharCode(uint8[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(str) {
    const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + pad;
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  async function compressJsonToHash(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream !== 'undefined') {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      return 'gz.' + toBase64Url(new Uint8Array(buf));
    }
    return 'raw.' + toBase64Url(bytes);
  }

  async function decompressHashToJson(token) {
    if (token.startsWith('gz.') && typeof DecompressionStream !== 'undefined') {
      const bytes = fromBase64Url(token.slice(3));
      const ds = new DecompressionStream('gzip');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const buf = await new Response(ds.readable).arrayBuffer();
      return JSON.parse(new TextDecoder().decode(buf));
    }
    const raw = token.startsWith('raw.') ? token.slice(4) : token;
    return JSON.parse(new TextDecoder().decode(fromBase64Url(raw)));
  }

  function stripHtml(html) {
    const tmp = document.createElement('div');
    tmp.innerHTML = html || '';
    return (tmp.textContent || tmp.innerText || '').trim();
  }

  // ===== 方式 1：生成独立单文件动态网页 (.html) =====
  function buildStandaloneHtml(prob) {
    const safeTitle = (prob.title || '六年级数学动画讲解').replace(/</g, '&lt;');
    const serialized = JSON.stringify({
      title: prob.title,
      category: prob.category,
      icon: prob.icon || '✨',
      accent: prob.accent || '#2563eb',
      accentBg: prob.accentBg || '#eff6ff',
      problemHtml: prob.problemHtml,
      altMethod: prob.altMethod || null,
      quiz: prob.quiz || null,
      steps: (prob.steps || []).map(st => ({
        pill: st.pill,
        stageTitle: st.stageTitle,
        stageHint: st.stageHint,
        badge: st.badge,
        heading: st.heading,
        talk: st.talk,
        speech: st.speech,
        formulas: st.formulas || [],
        tip: st.tip || '',
        svg: st.svg || ''
      }))
    }).replace(/<\/script>/gi, '<\\/script>');

    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeTitle} — 数学动画讲解</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:"Microsoft YaHei","PingFang SC",sans-serif;background:#f4f7fb;color:#1e293b;min-height:100vh;display:flex;flex-direction:column}
  header{background:#fff;border-bottom:1px solid #e2e8f0;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
  h1{font-size:18px;font-weight:900}
  .pills{display:flex;gap:6px;flex-wrap:wrap}
  .pill{padding:5px 11px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;color:#64748b;font-size:12.5px;cursor:pointer}
  .pill.active{background:#2563eb;color:#fff;border-color:#2563eb;font-weight:700}
  .tts{border:1px solid #e2e8f0;background:#fff;padding:6px 12px;border-radius:999px;cursor:pointer;font-size:13px;font-weight:600}
  .tts.on{background:#f0fdf4;border-color:#86efac;color:#16a34a}
  main{flex:1;display:grid;grid-template-columns:1.45fr 1fr;gap:16px;padding:16px 20px;max-width:1400px;width:100%;margin:0 auto}
  @media(max-width:900px){main{grid-template-columns:1fr}}
  .card{background:#fff;border-radius:18px;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,.06);display:flex;flex-direction:column;overflow:hidden}
  .card-h{padding:11px 16px;border-bottom:1px solid #e2e8f0;background:#fafcff;display:flex;justify-content:space-between;align-items:center}
  .stage{flex:1;padding:12px;display:flex;align-items:center;justify-content:center}
  svg#scene{width:100%;height:auto;max-height:500px;display:block}
  .exp{padding:16px;display:flex;flex-direction:column;gap:12px;overflow-y:auto}
  .pbox{background:#f8fafc;border-left:4px solid #2563eb;padding:10px 12px;border-radius:10px;font-size:13.5px;line-height:1.65}
  .badge{background:#eff6ff;color:#2563eb;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:999px;width:fit-content}
  .hd{font-size:19px;font-weight:800}
  .talk{background:#fffbeb;border:1.5px solid #fde68a;border-radius:14px;padding:12px 14px;font-size:15px;line-height:1.7;color:#451a03}
  .fbox{background:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px}
  .fline{font-size:15.5px;font-weight:700;font-family:"Consolas","Microsoft YaHei",monospace}
  .tip{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:10px 12px;font-size:13.5px;color:#166534;line-height:1.6}
  .hl-orange{background:#ffedd5;color:#c2410c;padding:1px 5px;border-radius:4px;font-weight:700}
  .hl-blue{background:#dbeafe;color:#1d4ed8;padding:1px 5px;border-radius:4px;font-weight:700}
  .hl-green{background:#dcfce7;color:#15803d;padding:1px 5px;border-radius:4px;font-weight:700}
  .hl-red{background:#fee2e2;color:#b91c1c;padding:1px 5px;border-radius:4px;font-weight:700}
  .alt{background:#eef2ff;border:1.5px solid #c7d2fe;border-radius:12px;padding:10px 12px;font-size:13.5px}
  .alt summary{cursor:pointer;font-weight:800;color:#3730a3}
  .alt ol{margin:8px 0 0 18px;line-height:1.65}
  .quiz{background:#fff7ed;border:1.5px solid #fed7aa;border-radius:12px;padding:10px 12px;font-size:13.5px}
  .quiz summary{cursor:pointer;font-weight:800;color:#c2410c}
  footer{background:#fff;border-top:1px solid #e2e8f0;padding:12px 20px;display:flex;justify-content:center;gap:12px}
  .btn{border:none;padding:9px 20px;border-radius:11px;font-size:14.5px;font-weight:700;cursor:pointer}
  .btn:disabled{opacity:.4;cursor:not-allowed}
  .b1{background:#f1f5f9;color:#1e293b}
  .b2{background:#fff7ed;color:#ea580c;border:1px solid #fed7aa}
  .b3{background:#2563eb;color:#fff}
  .fade-in{animation:fi .5s ease forwards}
  .pop-in{animation:pi .48s cubic-bezier(.34,1.56,.64,1) forwards}
  @keyframes fi{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @keyframes pi{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:scale(1)}}
</style>
</head>
<body>
<header>
  <h1>${prob.icon || '✨'} ${safeTitle}</h1>
  <div class="pills" id="pills"></div>
  <button class="tts" id="ttsBtn" onclick="toggleTTS()">🔇 语音朗读：关</button>
</header>
<main>
  <section class="card">
    <div class="card-h"><b id="stTitle" style="color:#2563eb"></b><span id="stHint" style="font-size:12.5px;color:#64748b"></span></div>
    <div class="stage"><svg id="scene" viewBox="0 0 760 490" xmlns="http://www.w3.org/2000/svg"></svg></div>
  </section>
  <section class="card"><div class="exp" id="exp"></div></section>
</main>
<footer>
  <button class="btn b1" id="prev" onclick="go(cur-1)">← 上一步</button>
  <button class="btn b2" onclick="go(cur)">↻ 重播动画</button>
  <button class="btn b3" id="next" onclick="go(cur+1)">下一步 →</button>
</footer>
<script>
const P = ${serialized};
let cur = 0, tts = false;
function toggleTTS(){tts=!tts;const b=document.getElementById('ttsBtn');b.classList.toggle('on',tts);b.textContent=tts?'🔊 语音朗读：开':'🔇 语音朗读：关';if(tts)speak(P.steps[cur].speech);else if('speechSynthesis'in window)speechSynthesis.cancel();}
function speak(t){if(!tts||!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=0.96;speechSynthesis.speak(u);}
function checkQ(){const v=(document.getElementById('qi').value||'').trim().replace(/[°度元个件cm²m²\\s]/gi,'');const t=String(P.quiz.answer||'').trim();const fb=document.getElementById('qfb');const ok=v===t||(!isNaN(Number(v))&&!isNaN(Number(t))&&Math.abs(Number(v)-Number(t))<1e-4);fb.style.display='block';fb.style.background=ok?'#dcfce7':'#fef3c7';fb.style.color=ok?'#166534':'#92400e';fb.innerHTML=ok?'🎉 <b>完全正确！</b> '+P.quiz.explain:'🤔 再算算看！提示：'+P.quiz.hint;}
function go(i){
  if(i<0||i>=P.steps.length)return; cur=i; const s=P.steps[i];
  document.getElementById('pills').innerHTML=P.steps.map((x,k)=>'<button class="pill '+(k===i?'active':'')+'" onclick="go('+k+')">'+x.pill+'</button>').join('');
  document.getElementById('stTitle').textContent=s.stageTitle||'';
  document.getElementById('stHint').textContent=s.stageHint||'';
  document.getElementById('scene').innerHTML=s.svg||'';
  const alt=P.altMethod?'<details class="alt"><summary>🔀 第二种思路：'+P.altMethod.title+'</summary><ol>'+P.altMethod.steps.map(x=>'<li>'+x+'</li>').join('')+'</ol></details>':'';
  const quiz=P.quiz?'<details class="quiz" '+(i===P.steps.length-1?'open':'')+'><summary>🎯 举一反三变式小测</summary><div style="margin:8px 0">'+P.quiz.question+'</div><div style="display:flex;gap:8px;align-items:center"><input id="qi" style="width:110px;padding:6px;border:1px solid #fdba74;border-radius:8px" placeholder="填答案"/><span>'+(P.quiz.unit||'')+'</span><button class="btn b3" style="padding:6px 12px;font-size:13px" onclick="checkQ()">批改</button></div><div id="qfb" style="display:none;margin-top:8px;padding:8px;border-radius:8px"></div></details>':'';
  document.getElementById('exp').innerHTML='<details class="pbox" open><summary><b>📖 原题回顾</b></summary>'+P.problemHtml+'</details><div class="badge">'+s.badge+'</div><div class="hd">'+s.heading+'</div><div class="talk">'+s.talk+'</div><div class="fbox">'+s.formulas.map(f=>'<div class="fline">'+f+'</div>').join('')+'</div><div class="tip">'+s.tip+'</div>'+alt+quiz;
  document.getElementById('prev').disabled=i===0;
  document.getElementById('next').disabled=i===P.steps.length-1;
  if(tts)speak(s.speech);
}
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);else if(e.key==='ArrowLeft')go(cur-1);});
go(0);
</script>
</body>
</html>`;
  }

  // ===== 方式 2：录制 1280x720 高清教学小视频 =====
  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    let line = '';
    let lines = 0;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '\n') {
        ctx.fillText(line, x, y + lines * lineHeight);
        line = '';
        lines++;
        if (lines >= maxLines) return lines;
        continue;
      }
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        ctx.fillText(line, x, y + lines * lineHeight);
        line = ch;
        lines++;
        if (lines >= maxLines) return lines;
      } else {
        line = test;
      }
    }
    if (line && lines < maxLines) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
    }
    return lines;
  }

  function svgFragmentToImage(svgInner) {
    return new Promise((resolve) => {
      const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="490" viewBox="0 0 760 490">${svgInner || ''}</svg>`;
      const blob = new Blob([fullSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }

  async function exportProblemVideo(prob, onProgress, useMic) {
    if (typeof MediaRecorder === 'undefined') {
      throw new Error('当前浏览器不支持视频录制，请改用「导出独立动态网页」或「复制分享链接」');
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    // 音频轨：支持柔和翻页提示音 + 可选麦克风同步配音
    let audioCtx = null;
    let micStream = null;
    let audioDest = null;
    function playChime(freq = 660) {
      if (!audioCtx || !audioDest) return;
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.35);
        osc.connect(gain);
        gain.connect(audioDest);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.38);
      } catch {}
    }

    const canvasStream = canvas.captureStream(30);
    const tracks = [...canvasStream.getVideoTracks()];

    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        audioDest = audioCtx.createMediaStreamDestination();
        if (useMic && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const micSource = audioCtx.createMediaStreamSource(micStream);
          micSource.connect(audioDest);
        }
        tracks.push(...audioDest.stream.getAudioTracks());
      }
    } catch (e) {
      if (useMic) throw new Error('无法开启麦克风权限，请允许浏览器使用麦克风或取消勾选配音后重试');
    }

    const combinedStream = new MediaStream(tracks);
    const mimeCandidates = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
    const mimeType = mimeCandidates.find(m => MediaRecorder.isTypeSupported(m)) || '';
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

    const recorder = new MediaRecorder(combinedStream, mimeType ? { mimeType, videoBitsPerSecond: 2500000 } : undefined);
    const chunks = [];
    recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };

    const donePromise = new Promise(resolve => {
      recorder.onstop = () => {
        if (micStream) micStream.getTracks().forEach(t => t.stop());
        if (audioCtx) audioCtx.close().catch(() => {});
        resolve(new Blob(chunks, { type: mimeType || 'video/webm' }));
      };
    });

    recorder.start();
    const steps = prob.steps || [];

    // ===== 开场原题封面（3.2 秒，节奏舒缓让孩子先看清原题） =====
    const introFrames = 96; // 30fps * 3.2s
    const problemPlain = stripHtml(prob.problemHtml);
    if (onProgress) onProgress(`正在录制开场原题页...${useMic ? '（可以开始朗读题目啦）' : ''}`);
    playChime(523);
    for (let f = 0; f < introFrames; f++) {
      const alpha = Math.min(1, f / 24);
      ctx.fillStyle = '#eff6ff';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(100, 86, 1080, 548, 28);
      ctx.fill();
      ctx.strokeStyle = '#bfdbfe';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.roundRect(510, 126, 260, 42, 21);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ 六年级数学动画课', 640, 154);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 40px "Microsoft YaHei", sans-serif';
      ctx.fillText(`${prob.icon || '✨'} ${prob.title || '数学动画讲解'}`, 640, 224);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(156, 266, 968, 260, 18);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 22px "Microsoft YaHei", sans-serif';
      ctx.fillText('📖 原题回顾：', 188, 308);

      ctx.fillStyle = '#334155';
      ctx.font = '24px "Microsoft YaHei", sans-serif';
      wrapText(ctx, problemPlain, 188, 354, 904, 40, 4);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`共 ${steps.length} 步动画拆解 · 马上开始 →`, 640, 586);
      ctx.textAlign = 'left';
      ctx.restore();

      const pct = ((f + 1) / (introFrames + steps.length * 165)) * 1280;
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(0, 712, pct, 8);
      await new Promise(r => setTimeout(r, 33));
    }

    // ===== 逐步骤录制（每步 5.5 秒，前 0.9 秒淡入） =====
    const stepFrames = 165; // 30fps * 5.5s
    const totalAllFrames = introFrames + steps.length * stepFrames;
    for (let idx = 0; idx < steps.length; idx++) {
      const st = steps[idx];
      const speechTip = useMic && st.speech ? `\n🎙️ 提词器：${st.speech}` : '';
      if (onProgress) onProgress(`正在录制第 ${idx + 1} / ${steps.length} 步...${speechTip}`);
      playChime(660 + idx * 55);
      const svgImg = await svgFragmentToImage(st.svg);
      const talkPlain = stripHtml(st.talk);
      const formulasPlain = (st.formulas || []).map(stripHtml);
      const tipPlain = stripHtml(st.tip);

      for (let f = 0; f < stepFrames; f++) {
        const alpha = Math.min(1, f / 26);
        ctx.fillStyle = '#f4f7fb';
        ctx.fillRect(0, 0, 1280, 720);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 1280, 72);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(0, 71, 1280, 2);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
        ctx.fillText(`${prob.icon || '✨'} ${prob.title || '数学动画讲解'}`, 32, 46);

        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.roundRect(1020, 18, 226, 36, 18);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`第 ${idx + 1} 步 / 共 ${steps.length} 步`, 1133, 42);
        ctx.textAlign = 'left';

        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(28, 94, 760, 594, 20);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#2563eb';
        ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
        ctx.fillText(st.stageTitle || '动画演示', 52, 134);

        if (svgImg) {
          ctx.drawImage(svgImg, 40, 156, 736, 474);
        }

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.roundRect(808, 94, 444, 594, 20);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 23px "Microsoft YaHei", sans-serif';
        const hLines = wrapText(ctx, st.heading || '', 832, 140, 396, 32, 2);

        const talkY = 148 + hLines * 32;
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.roundRect(828, talkY, 404, 190, 14);
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.stroke();
        ctx.fillStyle = '#451a03';
        ctx.font = '18px "Microsoft YaHei", sans-serif';
        wrapText(ctx, talkPlain, 844, talkY + 32, 372, 28, 6);

        const fY = talkY + 206;
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.roundRect(828, fY, 404, 140, 14);
        ctx.fill();
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();
        ctx.fillStyle = '#1d4ed8';
        ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
        formulasPlain.slice(0, 3).forEach((fl, fi) => {
          wrapText(ctx, fl, 844, fY + 34 + fi * 38, 372, 26, 1);
        });

        const tY = Math.min(606, fY + 154);
        ctx.fillStyle = '#f0fdf4';
        ctx.beginPath();
        ctx.roundRect(828, tY, 404, 64, 12);
        ctx.fill();
        ctx.fillStyle = '#166534';
        ctx.font = '16px "Microsoft YaHei", sans-serif';
        wrapText(ctx, tipPlain, 844, tY + 26, 372, 24, 2);

        ctx.restore();

        const pct = ((introFrames + idx * stepFrames + f + 1) / totalAllFrames) * 1280;
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(0, 712, pct, 8);

        await new Promise(r => setTimeout(r, 33));
      }
    }

    recorder.stop();
    const videoBlob = await donePromise;
    return { blob: videoBlob, ext };
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  // ===== 分享中心弹窗 UI =====
  function injectShareModal() {
    const style = document.createElement('style');
    style.textContent = `
      .share-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.52);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;z-index:9999;padding:18px}
      .share-backdrop.open{display:flex}
      .share-modal{background:#fff;width:100%;max-width:520px;border-radius:22px;box-shadow:0 24px 60px rgba(15,23,42,.24);overflow:hidden}
      .share-head{padding:16px 22px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#eff6ff 0%,#f0fdf4 100%)}
      .share-head h3{font-size:18px;font-weight:900;color:#0f172a}
      .share-body{padding:18px 22px;display:flex;flex-direction:column;gap:12px}
      .share-opt{display:flex;align-items:center;gap:14px;padding:14px 16px;border:1.5px solid #e2e8f0;border-radius:16px;background:#fff;cursor:pointer;text-align:left;transition:all .16s}
      .share-opt:hover{border-color:#2563eb;background:#f8fbff;transform:translateY(-1px)}
      .share-opt:disabled{opacity:.55;cursor:wait}
      .share-ico{font-size:28px;flex-shrink:0}
      .share-txt b{display:block;font-size:15.5px;color:#0f172a;margin-bottom:3px}
      .share-txt span{font-size:12.8px;color:#64748b;line-height:1.45;display:block}
      .share-tag{display:inline-block;font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;background:#dcfce7;color:#15803d;margin-left:6px}
      .share-msg{padding:10px 13px;border-radius:10px;font-size:13.5px;display:none;line-height:1.5}
      .share-msg.ok{display:block;background:#f0fdf4;color:#15803d;border:1px solid #86efac}
      .share-msg.info{display:block;background:#eff6ff;color:#1d4ed8}
      .share-msg.err{display:block;background:#fef2f2;color:#b91c1c}
      .share-foot{padding:10px 22px 16px;display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#64748b}
      .share-json-link{background:none;border:none;color:#64748b;text-decoration:underline;cursor:pointer;font-size:12.5px}
    `;
    document.head.appendChild(style);

    document.body.insertAdjacentHTML('beforeend', `
      <div class="share-backdrop" id="shareBackdrop">
        <div class="share-modal">
          <div class="share-head">
            <h3 id="shareModalTitle">📤 分享这道动画题</h3>
            <button class="diy-close" onclick="closeShareModal()">✕</button>
          </div>
          <div class="share-body">
            <button class="share-opt" id="btnShareLink">
              <div class="share-ico">🔗</div>
              <div class="share-txt">
                <b>复制微信直达链接 <span class="share-tag">最推荐 · 手机秒开</span></b>
                <span>发到微信群里，其他家长点一下就能直接看动画，无需下载任何文件！</span>
              </div>
            </button>
            <button class="share-opt" id="btnShareHtml">
              <div class="share-ico">🌐</div>
              <div class="share-txt">
                <b>导出独立动态网页 (.html) <span class="share-tag">可互动+语音</span></b>
                <span>生成一个单独的动画课件网页，电脑双击/手机浏览器直接打开，离线也能看！</span>
              </div>
            </button>
            <button class="share-opt" id="btnShareVideo">
              <div class="share-ico">🎬</div>
              <div class="share-txt">
                <b>导出高清讲解小视频 (.mp4 / .webm)</b>
                <span>带 3 秒原题开场 + 每步 5.5 秒舒缓节奏 + 翻页提示音（可勾选下方麦克风同步配音）</span>
              </div>
            </button>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:#334155;padding:0 6px;cursor:pointer;user-select:none;">
              <input type="checkbox" id="shareUseMic" style="width:16px;height:16px;accent-color:#2563eb" />
              <span>🎙️ 录制视频时开启麦克风同步配音（录制时会弹出提词器，边念边录）</span>
            </label>
            <div class="share-msg" id="shareMsg" style="white-space:pre-line;"></div>
          </div>
          <div class="share-foot">
            <button class="share-json-link" id="btnShareJson">导出 .json 备份文件（供导入用）</button>
            <button class="btn btn-secondary" style="padding:6px 14px;font-size:13px" onclick="closeShareModal()">关闭</button>
          </div>
        </div>
      </div>
    `);
  }

  let activeShareRaw = null;

  function setShareMsg(type, text) {
    const el = document.getElementById('shareMsg');
    el.className = 'share-msg ' + (type || '');
    el.textContent = text || '';
  }

  window.closeShareModal = function () {
    document.getElementById('shareBackdrop').classList.remove('open');
    setShareMsg('', '');
  };

  window.openShareModal = function (id) {
    const rawList = JSON.parse(localStorage.getItem('kangyi_math_diy_problems_v1') || '[]');
    const raw = rawList.find(p => p.id === id);
    if (!raw) { alert('未找到该 DIY 题目数据'); return; }
    activeShareRaw = raw;
    document.getElementById('shareModalTitle').textContent = `📤 分享：${raw.title || '这道题'}`;
    setShareMsg('', '');
    document.getElementById('shareBackdrop').classList.add('open');

    const safeName = (raw.title || '数学动画讲解').replace(/[\\/:*?"<>|]/g, '_');

    document.getElementById('btnShareLink').onclick = async () => {
      try {
        setShareMsg('info', '正在生成微信直达链接...');
        const token = await compressJsonToHash(raw);
        const base = window.location.origin + window.location.pathname;
        const url = `${base}#share=${token}`;
        await navigator.clipboard.writeText(url);
        setShareMsg('ok', '✅ 专属链接已复制到剪贴板！直接粘贴发到微信群，其他家长点开就能直接看这道动画题！');
      } catch (e) {
        setShareMsg('err', '复制失败：' + e.message);
      }
    };

    document.getElementById('btnShareHtml').onclick = () => {
      const html = buildStandaloneHtml(raw);
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${safeName}-动画讲解.html`);
      setShareMsg('ok', `✅ 已下载「${safeName}-动画讲解.html」，发到微信或电脑双击就能直接互动播放！`);
    };

    document.getElementById('btnShareVideo').onclick = async () => {
      const btn = document.getElementById('btnShareVideo');
      const useMic = !!document.getElementById('shareUseMic')?.checked;
      btn.disabled = true;
      try {
        setShareMsg('info', `🎬 正在后台录制原题开场和每一步动画（约 ${Math.round(3.2 + (raw.steps?.length || 4) * 5.5)} 秒），请稍候...`);
        const { blob, ext } = await exportProblemVideo(raw, msg => setShareMsg('info', '🎬 ' + msg), useMic);
        downloadBlob(blob, `${safeName}-动画讲解.${ext}`);
        setShareMsg('ok', `✅ 高清教学视频已下载（${safeName}-动画讲解.${ext}），可以直接发微信群播放！`);
      } catch (e) {
        setShareMsg('err', '视频录制失败：' + e.message);
      } finally {
        btn.disabled = false;
      }
    };

    document.getElementById('btnShareJson').onclick = () => {
      if (typeof window.exportDiyProblem === 'function') {
        window.exportDiyProblem(raw.id);
        setShareMsg('ok', '✅ 已导出 .json 备份文件。');
      }
    };
  };

  // 页面加载时自动检测 #share=... 链接并导入打开
  async function checkSharedHashOnLoad() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#share=')) return;
    try {
      const token = hash.slice('#share='.length);
      const raw = await decompressHashToJson(token);
      if (!raw || !Array.isArray(raw.steps)) return;
      const key = 'kangyi_math_diy_problems_v1';
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      let existingIdx = (window.MATH_PROBLEMS || []).findIndex(p => p.title === raw.title && p.isDiy);
      if (existingIdx === -1) {
        raw.id = 'diy-shared-' + Date.now();
        saved.push(raw);
        localStorage.setItem(key, JSON.stringify(saved));
        sessionStorage.setItem('kangyi_open_last', '1');
        history.replaceState(null, '', window.location.pathname);
        window.location.reload();
      } else {
        history.replaceState(null, '', window.location.pathname);
        if (typeof window.onDiyProblemsUpdated === 'function') {
          window.onDiyProblemsUpdated(existingIdx);
        }
      }
    } catch (e) {
      console.warn('解析分享链接失败:', e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectShareModal();
      checkSharedHashOnLoad();
    });
  } else {
    injectShareModal();
    checkSharedHashOnLoad();
  }
})();
