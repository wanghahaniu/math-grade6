// Cloudflare Worker 安全密码中转 + 家长共享公共题库脚本
// 环境变量（Secrets）：
//   - ACCESS_PASSWORD ：熟人访问密码（如 abc123）
//   - GEMINI_API_KEY  ：你的 Gemini API Key
// 可选绑定（KV Namespace，用于永久沉淀所有家长实名/匿名分享的公共题库）：
//   - 变量名：SHARED_KV

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Access-Password'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    // ===== 1. 公共共享题库：GET /shared（所有人可看历史沉淀） =====
    if (url.pathname === '/shared' && request.method === 'GET') {
      if (!env.SHARED_KV) {
        return new Response('[]', {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
      const data = (await env.SHARED_KV.get('problems_list')) || '[]';
      // 对外隐藏每条记录的 ownerToken，防止他人冒充分享人删除
      try {
        const safeList = JSON.parse(data).map(({ ownerToken, ...rest }) => rest);
        return new Response(JSON.stringify(safeList), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      } catch {
        return new Response(data, {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
    }

    // ===== 2b. 公共共享题库：DELETE /shared（管理员凭密码 或 分享人凭 ownerToken 删除） =====
    if (url.pathname === '/shared' && request.method === 'DELETE') {
      if (!env.SHARED_KV) {
        return new Response(JSON.stringify({ error: '尚未绑定 SHARED_KV' }), {
          status: 400,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
      try {
        const body = await request.json();
        const targetId = body.id;
        const ownerToken = body.ownerToken || '';
        const pwd = request.headers.get('X-Access-Password') || '';
        const isAdmin = !!(env.ACCESS_PASSWORD && pwd === env.ACCESS_PASSWORD);

        const raw = (await env.SHARED_KV.get('problems_list')) || '[]';
        const list = JSON.parse(raw);
        const found = list.find(p => p.id === targetId);
        if (!found) {
          return new Response(JSON.stringify({ ok: true, msg: '题目已不存在' }), {
            status: 200,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        }
        const isOwner = !!(found.ownerToken && ownerToken && found.ownerToken === ownerToken);
        if (!isAdmin && !isOwner) {
          return new Response(JSON.stringify({ error: '无权删除：仅分享人本人或管理员（输入密码）可删除此题' }), {
            status: 403,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        }
        const next = list.filter(p => p.id !== targetId);
        await env.SHARED_KV.put('problems_list', JSON.stringify(next));
        return new Response(JSON.stringify({ ok: true, remaining: next.length }), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
    }

    // ===== 2. 公共共享题库：POST /shared（凭熟人密码写入共享题库） =====
    if (url.pathname === '/shared' && request.method === 'POST') {
      const pwd = request.headers.get('X-Access-Password') || '';
      if (!env.ACCESS_PASSWORD || pwd !== env.ACCESS_PASSWORD) {
        return new Response(JSON.stringify({ error: '访问密码不对' }), {
          status: 401,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
      if (!env.SHARED_KV) {
        return new Response(JSON.stringify({ ok: false, msg: '尚未绑定 SHARED_KV' }), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
      try {
        const item = await request.json();
        const raw = (await env.SHARED_KV.get('problems_list')) || '[]';
        const list = JSON.parse(raw);
        list.push(item);
        // 最多保留最近 200 道共享题
        const trimmed = list.slice(-200);
        await env.SHARED_KV.put('problems_list', JSON.stringify(trimmed));
        return new Response(JSON.stringify({ ok: true, count: trimmed.length }), {
          status: 200,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
    }

    // ===== 3. 健康检查 =====
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ ok: true, service: 'math-diy-proxy', sharedEnabled: !!env.SHARED_KV }), {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    // ===== 4. Gemini AI 识图解题中转 =====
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
      const allowedModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash'];
      const model = allowedModels.includes(body.model) ? body.model : 'gemini-3.5-flash-lite';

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
