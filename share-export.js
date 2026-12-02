// 面向家长的轻量分享方式（省流量、零门槛）：
// 1. 🔗 一键复制微信直达链接（带醒目成功 Toast + 微信浏览器兼容兜底）
// 2. 🌐 导出独立动态网页 (.html)（仅十几 KB，双击直接互动播放+语音朗读）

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

  // 兼容微信内置浏览器 / iOS Safari 的可靠复制函数
  async function copyTextReliable(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.setAttribute('readonly', '');
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    return ok;
  }

  function showGlobalToast(message) {
    let toast = document.getElementById('globalShareToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'globalShareToast';
      toast.style.cssText = 'position:fixed;top:24px;left:50%;transform:translateX(-50%) translateY(-20px);background:#15803d;color:#fff;padding:12px 22px;border-radius:999px;font-size:14.5px;font-weight:800;box-shadow:0 12px 30px rgba(21,128,61,0.35);z-index:10001;opacity:0;transition:all .25s ease;pointer-events:none;max-width:92vw;text-align:center;';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });
    clearTimeout(toast._t);
    toast._t = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-50%) translateY(-20px)';
    }, 3200);
  }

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
  header{background:#fff;border-bottom:1px solid #e2e8f0;padding:12px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
  h1{font-size:17px;font-weight:900}
  .pills{display:flex;gap:6px;flex-wrap:wrap}
  .pill{padding:5px 10px;border-radius:999px;border:1px solid #e2e8f0;background:#fff;color:#64748b;font-size:12px;cursor:pointer}
  .pill.active{background:#2563eb;color:#fff;border-color:#2563eb;font-weight:700}
  .tts{border:1px solid #e2e8f0;background:#fff;padding:6px 12px;border-radius:999px;cursor:pointer;font-size:13px;font-weight:600}
  .tts.on{background:#f0fdf4;border-color:#86efac;color:#16a34a}
  main{flex:1;display:grid;grid-template-columns:1.45fr 1fr;gap:14px;padding:14px 18px;max-width:1400px;width:100%;margin:0 auto}
  @media(max-width:900px){main{grid-template-columns:1fr;padding:10px}}
  .card{background:#fff;border-radius:16px;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,.06);display:flex;flex-direction:column;overflow:hidden}
  .card-h{padding:10px 14px;border-bottom:1px solid #e2e8f0;background:#fafcff;display:flex;justify-content:space-between;align-items:center}
  .stage{flex:1;padding:10px;display:flex;align-items:center;justify-content:center}
  svg#scene{width:100%;height:auto;max-height:500px;display:block}
  .exp{padding:14px;display:flex;flex-direction:column;gap:11px;overflow-y:auto}
  .pbox{background:#f8fafc;border-left:4px solid #2563eb;padding:10px 12px;border-radius:10px;font-size:13.5px;line-height:1.65}
  .badge{background:#eff6ff;color:#2563eb;font-size:12.5px;font-weight:700;padding:4px 11px;border-radius:999px;width:fit-content}
  .hd{font-size:18.5px;font-weight:800}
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
  footer{background:#fff;border-top:1px solid #e2e8f0;padding:11px 16px;display:flex;justify-content:center;gap:10px;position:sticky;bottom:0}
  .btn{border:none;padding:9px 18px;border-radius:11px;font-size:14px;font-weight:700;cursor:pointer}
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
    <div class="card-h"><b id="stTitle" style="color:#2563eb"></b><span id="stHint" style="font-size:12px;color:#64748b"></span></div>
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

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  function injectShareModal() {
    const style = document.createElement('style');
    style.textContent = `
      .share-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.52);backdrop-filter:blur(3px);display:none;align-items:center;justify-content:center;z-index:9999;padding:18px}
      .share-backdrop.open{display:flex}
      .share-modal{background:#fff;width:100%;max-width:500px;border-radius:22px;box-shadow:0 24px 60px rgba(15,23,42,.24);overflow:hidden}
      .share-head{padding:16px 22px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#eff6ff 0%,#f0fdf4 100%)}
      .share-head h3{font-size:18px;font-weight:900;color:#0f172a}
      .share-body{padding:18px 22px;display:flex;flex-direction:column;gap:12px}
      .share-opt{display:flex;align-items:center;gap:14px;padding:14px 16px;border:1.5px solid #e2e8f0;border-radius:16px;background:#fff;cursor:pointer;text-align:left;transition:all .16s}
      .share-opt:hover{border-color:#2563eb;background:#f8fbff;transform:translateY(-1px)}
      .share-opt.copied{border-color:#16a34a;background:#f0fdf4}
      .share-ico{font-size:28px;flex-shrink:0}
      .share-txt b{display:block;font-size:15.5px;color:#0f172a;margin-bottom:3px}
      .share-txt span{font-size:12.8px;color:#64748b;line-height:1.45;display:block}
      .share-tag{display:inline-block;font-size:11px;font-weight:800;padding:2px 7px;border-radius:999px;background:#dcfce7;color:#15803d;margin-left:6px}
      .share-msg{padding:11px 14px;border-radius:12px;font-size:13.8px;display:none;line-height:1.55;font-weight:600}
      .share-msg.ok{display:block;background:#dcfce7;color:#15803d;border:1.5px solid #4ade80}
      .share-msg.info{display:block;background:#eff6ff;color:#1d4ed8}
      .share-msg.err{display:block;background:#fef2f2;color:#b91c1c}
      .share-manual-box{display:none;flex-direction:column;gap:6px;background:#f8fafc;padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1}
      .share-manual-box input{width:100%;padding:7px 9px;border:1px solid #94a3b8;border-radius:8px;font-size:12.5px}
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
              <div class="share-ico" id="linkIco">🔗</div>
              <div class="share-txt">
                <b id="linkBtnTitle">复制微信直达链接 <span class="share-tag">省流量 · 点开直看</span></b>
                <span>发到微信群里，其他家长点一下就能直接看动画+听语音，不用下载文件！</span>
              </div>
            </button>
            <div class="share-manual-box" id="shareManualBox">
              <span style="font-size:12.5px;color:#334155;font-weight:700">长按或全选下方链接手动复制：</span>
              <input type="text" id="shareManualInput" readonly onclick="this.select()" />
            </div>
            <button class="share-opt" id="btnShareHtml">
              <div class="share-ico">🌐</div>
              <div class="share-txt">
                <b>导出独立动态网页 (.html) <span class="share-tag">仅十几KB · 离线可看</span></b>
                <span>生成一个单独的动画课件网页，电脑双击/手机浏览器直接打开互动学习！</span>
              </div>
            </button>
            <div class="share-msg" id="shareMsg"></div>
          </div>
          <div class="share-foot">
            <button class="share-json-link" id="btnShareJson">导出 .json 备份文件</button>
            <button class="btn btn-secondary" style="padding:6px 14px;font-size:13px" onclick="closeShareModal()">关闭</button>
          </div>
        </div>
      </div>
    `);
  }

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
    const sharedList = window.__SHARED_RAW_LIST || [];
    const raw = rawList.find(p => p.id === id) || sharedList.find(p => p.id === id);
    if (!raw) { alert('未找到该题目数据'); return; }

    document.getElementById('shareModalTitle').textContent = `📤 分享：${raw.title || '这道题'}`;
    const btnLink = document.getElementById('btnShareLink');
    btnLink.classList.remove('copied');
    document.getElementById('linkIco').textContent = '🔗';
    document.getElementById('linkBtnTitle').innerHTML = '复制微信直达链接 <span class="share-tag">省流量 · 点开直看</span>';
    document.getElementById('shareManualBox').style.display = 'none';
    setShareMsg('', '');
    document.getElementById('shareBackdrop').classList.add('open');

    const safeName = (raw.title || '数学动画讲解').replace(/[\\/:*?"<>|]/g, '_');

    btnLink.onclick = async () => {
      try {
        setShareMsg('info', '正在生成专属链接...');
        const lightObj = { ...raw };
        delete lightObj.originalImage;
        const token = await compressJsonToHash(lightObj);
        const base = window.location.origin + window.location.pathname;
        const url = `${base}#share=${token}`;
        const copied = await copyTextReliable(url);
        if (copied) {
          btnLink.classList.add('copied');
          document.getElementById('linkIco').textContent = '✅';
          document.getElementById('linkBtnTitle').innerHTML = '复制成功！快去微信粘贴分享 <span class="share-tag">已复制</span>';
          setShareMsg('ok', '✅ 链接已复制成功！现在直接切到微信群，长按粘贴发送即可，对方点开就能看动画！');
          showGlobalToast('✅ 链接已复制成功！快去微信粘贴分享给家长吧');
        } else {
          document.getElementById('shareManualInput').value = url;
          document.getElementById('shareManualBox').style.display = 'flex';
          setShareMsg('info', '浏览器限制了自动复制，请点上方输入框全选复制后发微信群！');
        }
      } catch (e) {
        setShareMsg('err', '生成链接失败：' + e.message);
      }
    };

    document.getElementById('btnShareHtml').onclick = () => {
      const html = buildStandaloneHtml(raw);
      downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${safeName}-动画讲解.html`);
      setShareMsg('ok', `✅ 已下载「${safeName}-动画讲解.html」（超省流量），发给家长直接点开就能互动学习！`);
      showGlobalToast('✅ 动态网页已下载成功！');
    };

    document.getElementById('btnShareJson').onclick = () => {
      downloadBlob(new Blob([JSON.stringify(raw, null, 2)], { type: 'application/json;charset=utf-8' }), `${safeName}.json`);
      setShareMsg('ok', '✅ 已导出 .json 备份文件。');
    };
  };

  async function checkSharedHashOnLoad() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#share=')) return;
    try {
      const token = hash.slice('#share='.length);
      const raw = await decompressHashToJson(token);
      if (!raw || !Array.isArray(raw.steps)) return;
      const key = 'kangyi_math_diy_problems_v1';
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      const existingIdx = (window.MATH_PROBLEMS || []).findIndex(p => p.title === raw.title && p.isDiy);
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
