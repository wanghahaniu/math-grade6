// Cloudflare Worker 安全密码中转脚本（免费额度：每天 10 万次请求）
// 作用：把你的 Gemini API Key 和熟人密码安全藏在云端，绝不暴露在 GitHub Pages 公开源码里！
//
// 部署只需 3 步（2 分钟搞定）：
// 1. 登录 https://dash.cloudflare.com → 左侧 Workers & Pages → Create Worker → 粘贴本文件代码并点击 Deploy
// 2. 进入该 Worker 的 Settings → Variables and Secrets → 添加两个加密变量（Secret）：
//    - ACCESS_PASSWORD ：你设的熟人密码（比如 kangyi2026）
//    - GEMINI_API_KEY  ：你的 Gemini API Key（AIza 开头）
// 3. 复制生成的 Worker 地址（如 https://xxx.workers.dev），发给我填进网页即可！

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Access-Password'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: '仅支持 POST 请求' }), {
        status: 405,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    // 1. 校验熟人访问密码
    const pwd = request.headers.get('X-Access-Password') || '';
    if (!env.ACCESS_PASSWORD || pwd !== env.ACCESS_PASSWORD) {
      return new Response(JSON.stringify({ error: '访问密码不对，请向群主确认熟人口令' }), {
        status: 401,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: '服务端尚未配置 GEMINI_API_KEY' }), {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    try {
      const body = await request.json();
      const allowedModels = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];
      const model = allowedModels.includes(body.model) ? body.model : 'gemini-3.8-flash';

      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body.payload)
        }
      );

      const text = await upstream.text();
      return new Response(text, {
        status: upstream.status,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: '中转请求出错：' + err.message }), {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }
  }
};
