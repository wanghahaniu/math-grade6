// 康宜的六年级数学难题动画题库 —— 模块化题库数据
// 以后每拍一道新题，只需在这里追加一个题目对象，网页刷新后就会自动出现在左侧列表里！

(function () {
  function polarToCartesian(cx, cy, r, deg) {
    const rad = (deg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function sectorPath(cx, cy, r, startDeg, endDeg) {
    const s = polarToCartesian(cx, cy, r, startDeg);
    const e = polarToCartesian(cx, cy, r, endDeg);
    const largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${s.x.toFixed(2)} ${s.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${e.x.toFixed(2)} ${e.y.toFixed(2)} Z`;
  }

  /* ==================== 第 1 题：网购分档价格 ==================== */
  function q1GridBoxes(orangeCount) {
    let html = '';
    for (let i = 0; i < 20; i++) {
      const col = i % 10;
      const row = Math.floor(i / 10);
      const x = 60 + col * 64;
      const y = 74 + row * 66;
      const isOrange = i < orangeCount;
      const fill = isOrange ? '#fb923c' : '#3b82f6';
      const stroke = isOrange ? '#c2410c' : '#1d4ed8';
      const price = isOrange ? '11元' : '9元';
      html += `
        <g id="box-${i}" class="box-cell">
          <rect x="${x}" y="${y}" width="56" height="54" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <text x="${x + 28}" y="${y + 23}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">10件</text>
          <text x="${x + 28}" y="${y + 42}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${price}</text>
        </g>
      `;
    }
    return html;
  }

  const Q1 = {
    id: 'q1-shopping',
    num: 1,
    source: '1.jpg · 第12题',
    title: '网购分档价格问题',
    category: '假设思想',
    icon: '📦',
    accent: '#ea580c',
    accentBg: '#fff7ed',
    summary: '满100件九折包邮，不满100件加10%运费，求两次各买多少件',
    viewBox: '0 0 760 490',
    altMethod: {
      title: '列方程法（一元一次 / 二元 x, y 对照，顺滑衔接初一！）',
      desc: '不想用“鸡兔同笼假设法”？用方程直接按题意翻译，思路超稳，完全不会绕晕！',
      steps: [
        '【一元一次方程】设第一次网购 <span class="hl-orange">x</span> 件，则第二次网购 <span class="hl-blue">(200 - x)</span> 件。',
        '根据“总付款 = 1960 元”列方程：<span class="hl-orange">11x</span> + <span class="hl-blue">9(200 - x)</span> = 1960',
        '展开计算：11x + 1800 - 9x = 1960 ⇒ 2x = 160 ⇒ <span class="hl-orange">x = 80</span>（第一次），第二次 = 200 - 80 = <span class="hl-blue">120</span> 件。',
        '【拓展 · 初一二元方程】设第一次 x 件、第二次 y 件：x + y = 200 且 11x + 9y = 1960，把 y = 200 - x 代入就和上面一模一样！'
      ]
    },
    quiz: {
      question: '同样规则（不满 100 件 11 元/件，满 100 件 9 元/件）：两次共买 200 件，第一次不满 100 件，如果总付款变成 <b>1920 元</b>，请问<b>第一次</b>网购了多少件？',
      answer: '60',
      unit: '件',
      hint: '先假设 200 件全按 9 元买（共 1800 元），再算比 1920 元少了多少钱，最后除以每件差价 2 元！',
      explain: '差价 = 1920 - 1800 = 120（元），第一次件数 = 120 ÷ (11 - 9) = 60 件！'
    },
    problemHtml: `已知某种商品每件定价为 <b>10 元</b>，网购这种商品的数量<span class="hl-orange">不满 100 件</span>，则按定价付款，另外每件还要加付定价的 10% 作为快递费；网购的数量<span class="hl-blue">达到或超过 100 件</span>，则每件按定价的九折付款，而且免付快递费。某公司两次共网购这种商品 <b>200 件</b>，其中<span class="hl-orange">第一次的数量不满 100 件</span>，两次网购总计付款 <b>1960 元</b>，第一次、第二次分别网购多少件？`,
    steps: [
      {
        pill: '1. 算清两种单价',
        stageTitle: '商店的两张价格牌',
        stageHint: '先把绕口的规则翻译成每件多少钱',
        badge: '第 1 步 / 共 5 步 · 读题翻译官',
        heading: '先算清楚：买得少和买得多，每件分别花多少钱？',
        talk: '题目话很多，别慌！我们先把这家网店的收费规则，变成两张清清楚楚的<strong>价格牌</strong>：<br>• <strong>买得少（不满 100 件）</strong>：原价 10 元 + 10% 快递费（也就是 1 元）= <strong>每件 11 元</strong>。<br>• <strong>买得多（达到或超过 100 件）</strong>：打九折（10 元 × 90% = 9 元），还包邮！= <strong>每件 9 元</strong>。',
        speech: '第一步，先算清楚两种情况每件各花多少钱。买得少、不满100件时，原价10元加上1元快递费，每件要花11元；买得多、达到或超过100件时，打九折还免快递费，每件只要9元。',
        formulas: [
          `<span class="hl-orange">不满 100 件</span>：10 + 10 × 10% = <span class="hl-orange">11（元/件）</span>`,
          `<span class="hl-blue">满 100 件</span>：10 × 90% = <span class="hl-blue">9（元/件）</span>`
        ],
        tip: '💡 <strong>小窍门</strong>：以后看到“打几折、加运费”，第一步永远先把<strong>每件实际花多少钱</strong>算出来，题目瞬间就变简单一半！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <g class="pop-in">
              <rect x="255" y="22" width="250" height="56" rx="28" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
              <text x="380" y="57" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">🏷️ 商品定价：10 元 / 件</text>
            </g>
            <path d="M 320 84 Q 220 110 200 144" fill="none" stroke="#fb923c" stroke-width="4" stroke-dasharray="6 5"/>
            <path d="M 440 84 Q 540 110 560 144" fill="none" stroke="#60a5fa" stroke-width="4" stroke-dasharray="6 5"/>

            <g id="cardLeft" opacity="${ctx.animate ? 0 : 1}">
              <rect x="48" y="150" width="305" height="295" rx="22" fill="#fff7ed" stroke="#fb923c" stroke-width="3"/>
              <rect x="48" y="150" width="305" height="56" rx="22" fill="#ea580c"/>
              <rect x="48" y="185" width="305" height="21" fill="#ea580c"/>
              <text x="200" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">📦 买得少（不满 100 件）</text>
              <rect x="78" y="230" width="245" height="46" rx="10" fill="#fff" stroke="#fed7aa" stroke-width="2"/>
              <text x="200" y="260" text-anchor="middle" font-size="18" font-weight="700" fill="#334155">商品原价：10 元</text>
              <text x="200" y="300" text-anchor="middle" font-size="22" font-weight="900" fill="#ea580c">＋</text>
              <rect x="78" y="311" width="245" height="46" rx="10" fill="#fff" stroke="#fed7aa" stroke-width="2"/>
              <text x="200" y="341" text-anchor="middle" font-size="18" font-weight="700" fill="#c2410c">🚚 快递费 10%：1 元</text>
              <rect x="88" y="378" width="225" height="50" rx="14" fill="#ea580c"/>
              <text x="200" y="410" text-anchor="middle" font-size="23" font-weight="900" fill="#fff">实际：11 元 / 件</text>
            </g>

            <g id="cardRight" opacity="${ctx.animate ? 0 : 1}">
              <rect x="407" y="150" width="305" height="295" rx="22" fill="#eff6ff" stroke="#60a5fa" stroke-width="3"/>
              <rect x="407" y="150" width="305" height="56" rx="22" fill="#2563eb"/>
              <rect x="407" y="185" width="305" height="21" fill="#2563eb"/>
              <text x="560" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">🚚 买得多（≥ 100 件）</text>
              <rect x="437" y="230" width="245" height="46" rx="10" fill="#fff" stroke="#bfdbfe" stroke-width="2"/>
              <text x="560" y="260" text-anchor="middle" font-size="18" font-weight="700" fill="#334155">打九折：10 × 90% = 9 元</text>
              <text x="560" y="300" text-anchor="middle" font-size="22" font-weight="900" fill="#2563eb">＋</text>
              <rect x="437" y="311" width="245" height="46" rx="10" fill="#fff" stroke="#bfdbfe" stroke-width="2"/>
              <text x="560" y="341" text-anchor="middle" font-size="18" font-weight="700" fill="#16a34a">🎉 免快递费：0 元</text>
              <rect x="447" y="378" width="225" height="50" rx="14" fill="#2563eb"/>
              <text x="560" y="410" text-anchor="middle" font-size="23" font-weight="900" fill="#fff">实际：9 元 / 件</text>
            </g>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const el = svg.querySelector('#cardLeft');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('pop-in'); }
          }, 220);
          ctx.later(() => {
            const el = svg.querySelector('#cardRight');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('pop-in'); }
          }, 620);
        }
      },
      {
        pill: '2. 锁定两次档位',
        stageTitle: '200 件拆成两次买，第二次肯定超过 100 件！',
        stageHint: '观察进度条的切分',
        badge: '第 2 步 / 共 5 步 · 寻找隐藏线索',
        heading: '第一次不满 100 件，那第二次呢？',
        talk: '一共买了 <strong>200 件</strong>，分两次买。<br>题目告诉我们：<span class="hl-orange">第一次不满 100 件</span>（最多也就 99 件）。<br>那你想想，200 减去一个不到 100 的数，剩下的<span class="hl-blue">第二次</span>是不是<strong>一定超过 100 件</strong>（至少 101 件）？<br>太好了！这样就锁定了：<strong>第一次每件 11 元，第二次每件 9 元</strong>！',
        speech: '第二步，寻找隐藏线索。两次一共买了200件，题目说第一次不满100件，那么200减去不到100，第二次就一定超过100件！所以我们确定：第一次每件花11元，第二次每件花9元。',
        formulas: [
          `第一次 < 100 件  ⇒  按 <span class="hl-orange">11 元/件</span> 付款`,
          `第二次 = 200 - 第一次 > 100 件  ⇒  按 <span class="hl-blue">9 元/件</span> 付款`
        ],
        tip: '💡 <strong>豁然开朗</strong>：现在这道题已经变成熟悉的<strong>“鸡兔同笼”</strong>了——一共 200 件，有的 11 元，有的 9 元，总共花了 1960 元！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#1e293b">两次一共买 200 件，怎么分成两段？</text>
            <path d="M 80 112 L 80 97 L 680 97 L 680 112" fill="none" stroke="#475569" stroke-width="3"/>
            <text x="380" y="89" text-anchor="middle" font-size="18" font-weight="800" fill="#334155">总计 200 件</text>
            <rect x="80" y="126" width="600" height="90" rx="16" fill="#e2e8f0"/>
            <rect id="bar1" x="80" y="126" width="${ctx.animate ? 0 : 240}" height="90" rx="16" fill="#fb923c"/>
            <rect id="bar2" x="320" y="126" width="${ctx.animate ? 0 : 360}" height="90" rx="16" fill="#3b82f6"/>
            <line x1="380" y1="112" x2="380" y2="244" stroke="#dc2626" stroke-width="3" stroke-dasharray="7 5"/>
            <rect x="315" y="246" width="130" height="32" rx="16" fill="#fee2e2" stroke="#fca5a5" stroke-width="2"/>
            <text x="380" y="268" text-anchor="middle" font-size="15" font-weight="800" fill="#b91c1c">100 件分界线</text>

            <g id="barLabels" opacity="${ctx.animate ? 0 : 1}">
              <text x="200" y="165" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">第一次（不满 100 件）</text>
              <text x="200" y="194" text-anchor="middle" font-size="15.5" font-weight="700" fill="#fff7ed">没过红线 → 每件 11 元</text>
              <text x="500" y="165" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">第二次（一定超过 100 件！）</text>
              <text x="500" y="194" text-anchor="middle" font-size="15.5" font-weight="700" fill="#eff6ff">超过一大截 → 每件 9 元</text>
            </g>

            <g id="concl" opacity="${ctx.animate ? 0 : 1}">
              <rect x="90" y="308" width="580" height="135" rx="20" fill="#f0fdf4" stroke="#86efac" stroke-width="2.5"/>
              <text x="380" y="348" text-anchor="middle" font-size="20" font-weight="800" fill="#166534">✨ 转化成经典的“鸡兔同笼”问题啦！</text>
              <text x="380" y="385" text-anchor="middle" font-size="18" font-weight="700" fill="#334155">
                <tspan fill="#ea580c">11 元/件</tspan> 的商品 + <tspan fill="#2563eb">9 元/件</tspan> 的商品 = 共 <tspan fill="#1e293b">200 件</tspan>
              </text>
              <text x="380" y="418" text-anchor="middle" font-size="18" font-weight="700" fill="#334155">
                两次合起来一共花掉：<tspan fill="#dc2626">1960 元</tspan>
              </text>
            </g>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const b1 = svg.querySelector('#bar1');
            const b2 = svg.querySelector('#bar2');
            if (b1) { b1.style.transition = 'width 0.7s ease'; b1.setAttribute('width', '240'); }
            if (b2) { b2.style.transition = 'width 0.7s ease'; b2.setAttribute('width', '360'); }
          }, 140);
          ctx.later(() => {
            const lbl = svg.querySelector('#barLabels');
            if (lbl) { lbl.setAttribute('opacity', '1'); lbl.classList.add('fade-in'); }
          }, 820);
          ctx.later(() => {
            const c = svg.querySelector('#concl');
            if (c) { c.setAttribute('opacity', '1'); c.classList.add('pop-in'); }
          }, 1250);
        }
      },
      {
        pill: '3. 魔法假设全 9 元',
        stageTitle: '假设法：假如 200 件全按便宜价 9 元买',
        stageHint: '看看总价和实际付款差了多少钱',
        badge: '第 3 步 / 共 5 步 · 假设思想出马',
        heading: '假如 200 件全都是 9 元的，一共花多少钱？',
        talk: '我们用超好用的<strong>“假设法”</strong>！<br>想象 200 个包裹箱（每 1 小格代表 <strong>10 件</strong>，一共 20 格）<strong>全部变成蓝色的 9 元箱子</strong>。<br>这样总共只需要花 <strong>200 × 9 = 1800 元</strong>。<br>可是实际上花了 <strong>1960 元</strong>，比我们假设的<span class="hl-red">多花了 160 元</span>！',
        speech: '第三步，用假设法。假如这200件全部按便宜价9元来买，一共只要花1800元。但实际花了1960元，比假设的多出了160元。这多出来的160元是怎么回事呢？',
        formulas: [
          `假设全按 9 元买：200 × <span class="hl-blue">9</span> = <span class="hl-blue">1800（元）</span>`,
          `比实际少算了：1960 - 1800 = <span class="hl-red">160（元）</span>`
        ],
        tip: '💡 <strong>为什么差了 160 元？</strong> 因为我们把原本 11 元的第一次商品，硬给人家按 9 元算便宜了！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">魔法假设：200 件（20 格，每格 10 件）全部按 9 元算！</text>
            ${q1GridBoxes(0)}
            <g transform="translate(60, 238)">
              <text x="0" y="25" font-size="17" font-weight="800" fill="#1d4ed8">假设总价（全 9 元）：</text>
              <rect x="200" y="4" width="${ctx.animate ? 0 : 370}" height="32" rx="8" fill="#3b82f6" id="assumeBar"/>
              <text x="580" y="26" font-size="18" font-weight="800" fill="#1d4ed8" id="assumeTxt" opacity="${ctx.animate ? 0 : 1}">1800 元</text>

              <text x="0" y="84" font-size="17" font-weight="800" fill="#1e293b">实际总付款：</text>
              <rect x="200" y="63" width="${ctx.animate ? 0 : 408}" height="32" rx="8" fill="#64748b" id="actualBar"/>
              <text x="618" y="85" font-size="18" font-weight="800" fill="#1e293b" id="actualTxt" opacity="${ctx.animate ? 0 : 1}">1960 元</text>

              <g id="diffBox" opacity="${ctx.animate ? 0 : 1}">
                <rect x="570" y="4" width="38" height="32" rx="6" fill="#fee2e2" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
                <path d="M 589 42 L 589 58" stroke="#dc2626" stroke-width="2.5"/>
                <rect x="140" y="126" width="360" height="72" rx="16" fill="#fef2f2" stroke="#fca5a5" stroke-width="2.5"/>
                <text x="320" y="156" text-anchor="middle" font-size="20" font-weight="900" fill="#b91c1c">少了 1960 - 1800 = 160 元！</text>
                <text x="320" y="182" text-anchor="middle" font-size="15" font-weight="600" fill="#7f1d1d">因为第一次的 11 元箱子，被我们暂时按 9 元算便宜了</text>
              </g>
            </g>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const b1 = svg.querySelector('#assumeBar');
            const b2 = svg.querySelector('#actualBar');
            if (b1) { b1.style.transition = 'width 0.8s ease'; b1.setAttribute('width', '370'); }
            if (b2) { b2.style.transition = 'width 0.8s ease'; b2.setAttribute('width', '408'); }
          }, 180);
          ctx.later(() => {
            ['#assumeTxt', '#actualTxt', '#diffBox'].forEach(sel => {
              const el = svg.querySelector(sel);
              if (el) { el.setAttribute('opacity', '1'); el.classList.add('fade-in'); }
            });
          }, 960);
        }
      },
      {
        pill: '4. 换回贵箱补差价',
        stageTitle: '把 9 元箱换回 11 元箱，每换 1 件多花 2 元',
        stageHint: '看动画把 160 元差价一点点填平',
        badge: '第 4 步 / 共 5 步 · 步步换回求答案',
        heading: '每换回 1 件 11 元的，总价就多 2 元！',
        talk: '现在我们把蓝色的 <span class="hl-blue">9 元箱</span>，一批一批换回橙色的 <span class="hl-orange">11 元箱</span>：<br>每换回 <strong>1 件</strong>，价格就从 9 元变成 11 元，总价增加 <strong>11 - 9 = 2 元</strong>。<br>（动画里每 1 格是 10 件，换 1 格就加 20 元！）<br>要想把多花的 <span class="hl-red">160 元</span> 全补齐，需要换回 <strong>160 ÷ 2 = 80 件</strong>！<br>所以：<strong>第一次买了 80 件，第二次买了 120 件</strong>！',
        speech: '第四步，换回贵箱子补差价。每把1件从9元换回11元，就要多花2元。一共多花了160元，160除以2等于80件！所以第一次买了80件，第二次买了200减80等于120件。',
        formulas: [
          `每件差价：<span class="hl-orange">11</span> - <span class="hl-blue">9</span> = 2（元）`,
          `第一次件数：<span class="hl-red">160</span> ÷ 2 = <span class="hl-orange">80（件）</span>`,
          `第二次件数：200 - 80 = <span class="hl-blue">120（件）</span>`
        ],
        tip: '🎯 <strong>核对逻辑</strong>：80 件确实不满 100 件，120 件确实超过 100 件，完全符合题意！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="40" text-anchor="middle" font-size="19.5" font-weight="800" fill="#1e293b">把蓝箱(9元)换回橙箱(11元)：每换 1 格(10件)，总价 +20 元！</text>
            ${q1GridBoxes(ctx.animate ? 0 : 8)}
            <g transform="translate(60, 232)">
              <rect x="0" y="0" width="640" height="225" rx="20" fill="#fff" stroke="#e2e8f0" stroke-width="2"/>
              <text x="30" y="42" font-size="18" font-weight="800" fill="#334155">当前总价进度：</text>
              <text id="meterVal" x="610" y="42" text-anchor="end" font-size="24" font-weight="900" fill="${ctx.animate ? '#2563eb' : '#16a34a'}">${ctx.animate ? 1800 : 1960} 元 / 1960 元</text>
              <rect x="30" y="60" width="580" height="34" rx="17" fill="#e2e8f0"/>
              <rect id="meterFill" x="30" y="60" width="${ctx.animate ? 0 : 580}" height="34" rx="17" fill="#ea580c"/>
              <text id="swapStatus" x="320" y="134" text-anchor="middle" font-size="20" font-weight="800" fill="${ctx.animate ? '#c2410c' : '#16a34a'}">
                ${ctx.animate ? '准备开始换箱子，需要补齐 160 元...' : '🎉 刚好换了 8 格（80 件），差价 160 元全部补齐！'}
              </text>
              <g id="finalSplit" opacity="${ctx.animate ? 0 : 1}">
                <rect x="35" y="156" width="270" height="50" rx="12" fill="#fff7ed" stroke="#fb923c" stroke-width="2"/>
                <text x="170" y="188" text-anchor="middle" font-size="19" font-weight="800" fill="#ea580c">第一次（11元）：80 件</text>
                <rect x="335" y="156" width="270" height="50" rx="12" fill="#eff6ff" stroke="#60a5fa" stroke-width="2"/>
                <text x="470" y="188" text-anchor="middle" font-size="19" font-weight="800" fill="#2563eb">第二次（9元）：120 件</text>
              </g>
            </g>
          `;
          if (!ctx.animate) return;
          for (let k = 1; k <= 8; k++) {
            ctx.later(() => {
              const cell = svg.querySelector(`#box-${k - 1}`);
              if (cell) {
                cell.querySelector('rect').setAttribute('fill', '#fb923c');
                cell.querySelector('rect').setAttribute('stroke', '#c2410c');
                cell.querySelectorAll('text')[1].textContent = '11元';
              }
              const curMoney = 1800 + k * 20;
              const pct = (k / 8) * 580;
              const fill = svg.querySelector('#meterFill');
              if (fill) { fill.style.transition = 'width 0.3s ease'; fill.setAttribute('width', String(pct)); }
              const mv = svg.querySelector('#meterVal');
              if (mv) {
                mv.textContent = `${curMoney} 元 / 1960 元`;
                mv.setAttribute('fill', k === 8 ? '#16a34a' : '#ea580c');
              }
              const st = svg.querySelector('#swapStatus');
              if (st) {
                st.textContent = k < 8
                  ? `已换回 ${k * 10} 件 → 多花 ${k * 20} 元（还差 ${160 - k * 20} 元）`
                  : `🎉 刚好换了 8 格（80 件），差价 160 元全部补齐！`;
                if (k === 8) st.setAttribute('fill', '#16a34a');
              }
              if (k === 8) {
                const fs = svg.querySelector('#finalSplit');
                if (fs) { fs.setAttribute('opacity', '1'); fs.classList.add('pop-in'); }
              }
            }, k * 360);
          }
        }
      },
      {
        pill: '5. 验算与小实验',
        stageTitle: '验算通关 + 动手拖动试一试',
        stageHint: '拖动右侧滑块改变总付款，观察件数变化',
        badge: '第 5 步 / 共 5 步 · 验算 + 互动实验',
        heading: '算完记得验算，再记一句解题大招！',
        talk: '我们来当小老师验算一遍：<br>• 第一次 80 件 × 11 元 = <strong>880 元</strong><br>• 第二次 120 件 × 9 元 = <strong>1080 元</strong><br>• 合起来：880 + 1080 = <strong>1960 元</strong>，一分不差！✅',
        speech: '最后一步，验算一下。第一次80件乘以11元是880元，第二次120件乘以9元是1080元，加起来正好是1960元！答：第一次网购80件，第二次网购120件。',
        formulas: [
          `验算：<span class="hl-orange">80 × 11</span> + <span class="hl-blue">120 × 9</span> = 880 + 1080 = <span class="hl-green">1960（元）✓</span>`,
          `答：第一次网购 <span class="hl-orange">80 件</span>，第二次网购 <span class="hl-blue">120 件</span>。`
        ],
        tip: '🏆 <strong>康宜专属大招口诀</strong>：<br>分段计费别发愁，先算单价定档口；<br>假设全买便宜货，总差除以单件差，贵的件数立到手！',
        lab: {
          label: '🧪 互动小实验：如果总付款变成',
          unit: '元',
          min: 1820,
          max: 1990,
          step: 10,
          defaultValue: 1960,
          renderResult(val) {
            const q1 = (val - 1800) / 2;
            const q2 = 200 - q1;
            return `差价 = ${val} - 1800 = <b>${val - 1800} 元</b><br/>第一次买 = ${val - 1800} ÷ 2 = <b style="color:#ea580c">${q1} 件</b>，第二次买 = <b style="color:#2563eb">${q2} 件</b>`;
          }
        },
        draw(svg, ctx) {
          const totalPay = ctx.labValue || 1960;
          const q1 = (totalPay - 1800) / 2;
          const q2 = 200 - q1;
          const p1 = q1 * 11;
          const p2 = q2 * 9;
          const w1 = (q1 / 200) * 600;
          const w2 = (q2 / 200) * 600;
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#166534">✅ 账单验算：每一分钱都对得上！</text>
            <g transform="translate(55, 76)">
              <rect x="0" y="0" width="295" height="192" rx="20" fill="#fff7ed" stroke="#fb923c" stroke-width="3"/>
              <text x="147" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#c2410c">📦 第一次网购</text>
              <text x="147" y="90" text-anchor="middle" font-size="38" font-weight="900" fill="#ea580c">${q1} 件</text>
              <text x="147" y="126" text-anchor="middle" font-size="15.5" font-weight="700" fill="#7c2d12">（不满 100 件，单价 11 元）</text>
              <rect x="35" y="142" width="225" height="36" rx="10" fill="#ea580c"/>
              <text x="147" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${q1} × 11 = ${p1} 元</text>
            </g>
            <text x="380" y="185" text-anchor="middle" font-size="34" font-weight="900" fill="#64748b">＋</text>
            <g transform="translate(410, 76)">
              <rect x="0" y="0" width="295" height="192" rx="20" fill="#eff6ff" stroke="#60a5fa" stroke-width="3"/>
              <text x="147" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1d4ed8">🚚 第二次网购</text>
              <text x="147" y="90" text-anchor="middle" font-size="38" font-weight="900" fill="#2563eb">${q2} 件</text>
              <text x="147" y="126" text-anchor="middle" font-size="15.5" font-weight="700" fill="#1e3a8a">（满 100 件，单价 9 元）</text>
              <rect x="35" y="142" width="225" height="36" rx="10" fill="#2563eb"/>
              <text x="147" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${q2} × 9 = ${p2} 元</text>
            </g>
            <g transform="translate(80, 304)">
              <text x="300" y="0" text-anchor="middle" font-size="16" font-weight="700" fill="#475569">200 件分配比例条</text>
              <rect x="0" y="14" width="${w1}" height="44" rx="10" fill="#fb923c"/>
              <rect x="${w1 + 4}" y="14" width="${Math.max(0, w2 - 4)}" height="44" rx="10" fill="#3b82f6"/>
              <text x="${w1 / 2}" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${q1} 件</text>
              <text x="${w1 + w2 / 2}" y="42" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${q2} 件</text>
            </g>
            <rect x="130" y="390" width="500" height="66" rx="18" fill="#f0fdf4" stroke="#4ade80" stroke-width="3"/>
            <text x="380" y="432" text-anchor="middle" font-size="24" font-weight="900" fill="#15803d">
              总计：${p1} + ${p2} = ${totalPay} 元 ✓
            </text>
          `;
        }
      }
    ]
  };

  /* ==================== 第 2 题：三个扇形的圆心角 ==================== */
  function q2CakeRow(x0, y0, count, color, stroke, label, sublabel, id, hidden) {
    let blocks = '';
    for (let i = 0; i < count; i++) {
      const x = x0 + i * 74;
      blocks += `
        <g>
          <rect x="${x}" y="${y0}" width="64" height="56" rx="12" fill="${color}" stroke="${stroke}" stroke-width="2.5"/>
          <text x="${x + 32}" y="${y0 + 35}" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1 份</text>
        </g>
      `;
    }
    return `
      <g id="${id}" opacity="${hidden ? 0 : 1}">
        <text x="55" y="${y0 + 26}" font-size="22" font-weight="900" fill="${stroke}">${label}</text>
        <text x="55" y="${y0 + 50}" font-size="13.5" font-weight="700" fill="#64748b">${sublabel}</text>
        ${blocks}
        <text x="${x0 + count * 74 + 18}" y="${y0 + 36}" font-size="20" font-weight="900" fill="${stroke}">= ${count} 份</text>
      </g>
    `;
  }

  const Q2 = {
    id: 'q2-sectors',
    num: 2,
    source: '2.jpg · 第11题',
    title: '三个扇形的圆心角',
    category: '圆与扇形',
    icon: '🍰',
    accent: '#7c3aed',
    accentBg: '#f5f3ff',
    summary: 'A是B的2倍，C是A的3/4，用切蛋糕份数法秒求三个圆心角',
    viewBox: '0 0 760 490',
    altMethod: {
      title: '连比巧算法（A : B : C = 4 : 2 : 3，按比例分配 3 秒秒杀）',
      desc: '把倍数和分数统一写成连比，和六年级上册学的“按比分配”完美对接！',
      steps: [
        'A 是 B 的 2 倍 ⇒ A : B = 2 : 1 = <span class="hl-orange">4</span> : <span class="hl-blue">2</span>',
        'C 是 A 的 3/4 ⇒ C : A = <span class="hl-green">3</span> : <span class="hl-orange">4</span>',
        '合起来得到连比：A : B : C = <span class="hl-orange">4</span> : <span class="hl-blue">2</span> : <span class="hl-green">3</span>，总份数 = 4 + 2 + 3 = 9 份',
        '按比分配：A = 360° × 4/9 = 160°，B = 360° × 2/9 = 80°，C = 360° × 3/9 = 120°！'
      ]
    },
    quiz: {
      question: '把一张圆形纸分成 A、B、C 三个扇形，A 的圆心角是 B 的 <b>3 倍</b>，C 的圆心角是 A 的 <b>2/3</b>，请问 <b>B 扇形</b>的圆心角是多少度？',
      answer: '60',
      unit: '°',
      hint: '设 B = 1 份，那 A 是 3 份，C 是 3 份的 2/3 也就是 2 份！算算一共几份，再用 360° 除以总份数。',
      explain: 'B=1 份，A=3 份，C=2 份，共 1+3+2=6 份；每份 = 360° ÷ 6 = 60°，所以 B = 60°！'
    },
    problemHtml: `乐乐把一张圆形纸分成了 <span class="hl-orange">A</span>、<span class="hl-blue">B</span>、<span class="hl-green">C</span> 三个扇形，其中 <span class="hl-orange">A 扇形</span>的圆心角是 <span class="hl-blue">B 扇形</span>的 <b>2 倍</b>，<span class="hl-green">C 扇形</span>的圆心角是 <span class="hl-orange">A 扇形</span>的 <b>3/4</b>，那么这三个扇形的圆心角各是多少度？`,
    steps: [
      {
        pill: '1. 找隐藏条件',
        stageTitle: '一张完整的圆形纸 = 360°',
        stageHint: '看圆心角转满一整圈',
        badge: '第 1 步 / 共 5 步 · 挖出隐藏条件',
        heading: '题目没写总度数，但我们一眼就知道！',
        talk: '乐乐把<strong>一整张圆形纸</strong>剪成了 A、B、C 三个扇形。<br>不管怎么剪，把这三个扇形的尖角拼回圆心，合起来永远是一个<strong>周角 = 360°</strong>！<br>所以隐藏的大条件就是：<span class="hl-orange">A</span> + <span class="hl-blue">B</span> + <span class="hl-green">C</span> = <strong>360°</strong>。',
        speech: '第一步，挖出隐藏条件。乐乐把一整张圆形纸分成A、B、C三个扇形，它们拼回圆心正好转满一整圈，所以三个圆心角加起来一定是360度！',
        formulas: [`<span class="hl-orange">∠A</span> + <span class="hl-blue">∠B</span> + <span class="hl-green">∠C</span> = <span class="hl-purple">360°</span>`],
        tip: '💡 <strong>读题雷达</strong>：在圆和扇形的题目里，看到“把一张圆形纸分成几个扇形”，立刻在脑子里点亮 <strong>360°</strong>！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1e293b">一张完整的圆形纸，绕圆心一圈是 360°</text>
            <circle cx="380" cy="248" r="162" fill="#f1f5f9" stroke="#94a3b8" stroke-width="3"/>
            <circle id="sweep" cx="380" cy="248" r="81" fill="none" stroke="#8b5cf6" stroke-width="162"
              stroke-dasharray="509" stroke-dashoffset="${ctx.animate ? 509 : 0}" transform="rotate(-90 380 248)" opacity="0.22"/>
            <g id="sec3" opacity="${ctx.animate ? 0 : 1}">
              <path d="${sectorPath(380, 248, 162, 0, 160)}" fill="#fb923c" fill-opacity="0.72" stroke="#fff" stroke-width="4"/>
              <path d="${sectorPath(380, 248, 162, 160, 240)}" fill="#3b82f6" fill-opacity="0.72" stroke="#fff" stroke-width="4"/>
              <path d="${sectorPath(380, 248, 162, 240, 360)}" fill="#22c55e" fill-opacity="0.72" stroke="#fff" stroke-width="4"/>
              <text x="470" y="230" text-anchor="middle" font-size="28" font-weight="900" fill="#fff">A = ?</text>
              <text x="342" y="340" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">B = ?</text>
              <text x="290" y="200" text-anchor="middle" font-size="28" font-weight="900" fill="#fff">C = ?</text>
            </g>
            <circle cx="380" cy="248" r="44" fill="#fff" stroke="#7c3aed" stroke-width="3"/>
            <text x="380" y="256" text-anchor="middle" font-size="22" font-weight="900" fill="#7c3aed">360°</text>
            <text x="380" y="454" text-anchor="middle" font-size="18" font-weight="800" fill="#475569">A + B + C 拼起来 = 一整个圆 = 360°</text>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const sw = svg.querySelector('#sweep');
            if (sw) { sw.style.transition = 'stroke-dashoffset 0.95s ease'; sw.setAttribute('stroke-dashoffset', '0'); }
          }, 120);
          ctx.later(() => {
            const s3 = svg.querySelector('#sec3');
            if (s3) { s3.setAttribute('opacity', '1'); s3.classList.add('fade-in'); }
          }, 1050);
        }
      },
      {
        pill: '2. 切蛋糕定份数',
        stageTitle: '巧选“小蛋糕块”，告别讨厌的分数！',
        stageHint: '为什么把 A 切成 4 份最聪明？',
        badge: '第 2 步 / 共 5 步 · 把倍数和分数变成“几块蛋糕”',
        heading: '巧设 A = 4 份，B 和 C 瞬间变成整数块！',
        talk: '题目里有分数 <b>3/4</b>，直接算容易晕。我们来玩<strong>切蛋糕</strong>：<br>• 既然 C 是 A 的 <b>3/4</b>，那我们就把 <span class="hl-orange">A 切成 4 块</span>一样大的小蛋糕！<br>• 因为 A 是 B 的 2 倍（也就是说 B 是 A 的一半），4 块的一半就是 <span class="hl-blue">B = 2 块</span>！<br>• C 是 A 的 3/4，4 块里拿 3 块，所以 <span class="hl-green">C = 3 块</span>！',
        speech: '第二步，用切蛋糕法避开分数！因为C是A的四分之三，我们聪明地把A切成4块一样大的小蛋糕。A是B的2倍，所以B是A的一半，占2块；C是A的四分之三，占3块！',
        formulas: [
          `设 <span class="hl-orange">A = 4 份</span>`,
          `则 <span class="hl-blue">B = 4 ÷ 2 = 2 份</span>`,
          `且 <span class="hl-green">C = 4 × 3/4 = 3 份</span>`
        ],
        tip: '💡 <strong>绝妙技巧</strong>：看到“谁是谁的 3/4”，就把“的”前面的那个数设成<strong>分母的倍数（4 份）</strong>，一下子全变整数！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">把 A 当作“切蛋糕标准”，全部变成一样的整数份！</text>
            ${q2CakeRow(245, 92, 4, '#fb923c', '#c2410c', '扇形 A', '先切成 4 份', 'rowA', ctx.animate)}
            ${q2CakeRow(245, 195, 2, '#3b82f6', '#1d4ed8', '扇形 B', 'A 是 B 的 2 倍 → 一半', 'rowB', ctx.animate)}
            ${q2CakeRow(245, 298, 3, '#22c55e', '#15803d', '扇形 C', 'A 的 3/4 → 4 份取 3 份', 'rowC', ctx.animate)}
            <g id="sumBanner" opacity="${ctx.animate ? 0 : 1}">
              <rect x="110" y="398" width="540" height="62" rx="16" fill="#f5f3ff" stroke="#c4b5fd" stroke-width="2.5"/>
              <text x="380" y="436" text-anchor="middle" font-size="21" font-weight="900" fill="#6d28d9">
                合起来一共：4 + 2 + 3 = 9 份（完全没有分数啦！）
              </text>
            </g>
          `;
          if (!ctx.animate) return;
          ['#rowA', '#rowB', '#rowC', '#sumBanner'].forEach((sel, idx) => {
            ctx.later(() => {
              const el = svg.querySelector(sel);
              if (el) { el.setAttribute('opacity', '1'); el.classList.add('fade-in'); }
            }, 180 + idx * 520);
          });
        }
      },
      {
        pill: '3. 拼回整圆算 1 份',
        stageTitle: '9 块一样大的小蛋糕，拼成 360° 大圆盘！',
        stageHint: '看看每 1 小块是多少度',
        badge: '第 3 步 / 共 5 步 · 算清每一小块的度数',
        heading: '一共 9 块小蛋糕 = 360°，每块几度？',
        talk: '数一数，三个扇形合起来一共有几块小蛋糕？<br><span class="hl-orange">4 块</span> + <span class="hl-blue">2 块</span> + <span class="hl-green">3 块</span> = <strong>9 块</strong>！<br>这 9 块一模一样的小蛋糕拼在一起正好是 <strong>360°</strong>。<br>那每一小块就是：<strong>360° ÷ 9 = 40°</strong>！',
        speech: '第三步，把9块一样大的小蛋糕拼回大圆盘！4加2加3一共是9块，合起来是360度，那么每1小块就是360除以9，等于40度！',
        formulas: [
          `总份数：<span class="hl-orange">4</span> + <span class="hl-blue">2</span> + <span class="hl-green">3</span> = <span class="hl-purple">9（份）</span>`,
          `每 1 份：<span class="hl-purple">360°</span> ÷ 9 = <span class="hl-purple">40°</span>`
        ],
        tip: '💡 <strong>超好算</strong>：36 ÷ 9 = 4，后面添个 0 就是 40°，口算 1 秒就能算出来！',
        draw(svg, ctx) {
          const cx = 380, cy = 252, r = 168;
          const colors = ['#fb923c','#fb923c','#fb923c','#fb923c','#3b82f6','#3b82f6','#22c55e','#22c55e','#22c55e'];
          let slices = '';
          for (let i = 0; i < 9; i++) {
            const p = polarToCartesian(cx, cy, 114, i * 40 + 20);
            slices += `
              <g id="slice-${i}" opacity="${ctx.animate ? 0 : 1}">
                <path d="${sectorPath(cx, cy, r, i * 40, (i + 1) * 40)}" fill="${colors[i]}" stroke="#ffffff" stroke-width="3.5"/>
                <text x="${p.x.toFixed(1)}" y="${(p.y + 6).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">40°</text>
              </g>
            `;
          }
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">9 块小蛋糕拼满 360°，每 1 块 = 360° ÷ 9 = 40°</text>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 4"/>
            ${slices}
            <circle cx="${cx}" cy="${cy}" r="36" fill="#fff" stroke="#7c3aed" stroke-width="3"/>
            <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="18" font-weight="900" fill="#7c3aed">9 份</text>
            <g transform="translate(155, 446)">
              <rect x="0" y="0" width="18" height="18" rx="4" fill="#fb923c"/>
              <text x="26" y="15" font-size="15" font-weight="700" fill="#334155">A：4 块</text>
              <rect x="155" y="0" width="18" height="18" rx="4" fill="#3b82f6"/>
              <text x="181" y="15" font-size="15" font-weight="700" fill="#334155">B：2 块</text>
              <rect x="310" y="0" width="18" height="18" rx="4" fill="#22c55e"/>
              <text x="336" y="15" font-size="15" font-weight="700" fill="#334155">C：3 块</text>
            </g>
          `;
          if (!ctx.animate) return;
          for (let i = 0; i < 9; i++) {
            ctx.later(() => {
              const el = svg.querySelector(`#slice-${i}`);
              if (el) { el.setAttribute('opacity', '1'); el.classList.add('fade-in'); }
            }, 140 + i * 190);
          }
        }
      },
      {
        pill: '4. 合并出答案',
        stageTitle: '把各自的小块合并，答案立刻揭晓！',
        stageHint: '每个扇形里都保留了 40° 的虚线刻度',
        badge: '第 4 步 / 共 5 步 · 合并算最终度数',
        heading: '各自领走自己的小块，乘以 40° 就搞定！',
        talk: '每一小块都是 <strong>40°</strong>，现在各领各的：<br>• <span class="hl-orange">A 扇形</span> 占 4 块：4 × 40° = <strong>160°</strong><br>• <span class="hl-blue">B 扇形</span> 占 2 块：2 × 40° = <strong>80°</strong><br>• <span class="hl-green">C 扇形</span> 占 3 块：3 × 40° = <strong>120°</strong>',
        speech: '第四步，各自合并算结果。每1小块是40度，A占4块，4乘40等于160度；B占2块，2乘40等于80度；C占3块，3乘40等于120度！',
        formulas: [
          `<span class="hl-orange">A 扇形</span>：4 × 40° = <span class="hl-orange">160°</span>`,
          `<span class="hl-blue">B 扇形</span>：2 × 40° = <span class="hl-blue">80°</span>`,
          `<span class="hl-green">C 扇形</span>：3 × 40° = <span class="hl-green">120°</span>`
        ],
        tip: '✅ <strong>顺手验算</strong>：160° + 80° + 120° = 360°；160° 是 80° 的 2 倍；120° ÷ 160° = 3/4，三条全对！',
        draw(svg) {
          const cx = 295, cy = 255, r = 166;
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#166534">🎉 合并完成！三个扇形的真实大小如下：</text>
            <g class="pop-in">
              <path d="${sectorPath(cx, cy, r, 0, 160)}" fill="#fb923c" stroke="#fff" stroke-width="5"/>
              <path d="${sectorPath(cx, cy, r, 160, 240)}" fill="#3b82f6" stroke="#fff" stroke-width="5"/>
              <path d="${sectorPath(cx, cy, r, 240, 360)}" fill="#22c55e" stroke="#fff" stroke-width="5"/>
              ${[40,80,120,200,280,320].map(a => {
                const p = polarToCartesian(cx, cy, r, a);
                return `<line x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.6"/>`;
              }).join('')}
              <text x="385" y="232" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">A 扇形</text>
              <text x="385" y="264" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">160°</text>
              <text x="255" y="348" text-anchor="middle" font-size="22" font-weight="900" fill="#fff">B 扇形</text>
              <text x="255" y="376" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">80°</text>
              <text x="204" y="198" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">C 扇形</text>
              <text x="204" y="228" text-anchor="middle" font-size="26" font-weight="900" fill="#fff">120°</text>
            </g>
            <g transform="translate(500, 108)">
              <rect x="0" y="0" width="222" height="82" rx="16" fill="#fff7ed" stroke="#fb923c" stroke-width="2.5"/>
              <text x="111" y="32" text-anchor="middle" font-size="16" font-weight="800" fill="#c2410c">A = 4 份 × 40°</text>
              <text x="111" y="66" text-anchor="middle" font-size="28" font-weight="900" fill="#ea580c">160°</text>
              <rect x="0" y="102" width="222" height="82" rx="16" fill="#eff6ff" stroke="#60a5fa" stroke-width="2.5"/>
              <text x="111" y="134" text-anchor="middle" font-size="16" font-weight="800" fill="#1d4ed8">B = 2 份 × 40°</text>
              <text x="111" y="168" text-anchor="middle" font-size="28" font-weight="900" fill="#2563eb">80°</text>
              <rect x="0" y="204" width="222" height="82" rx="16" fill="#f0fdf4" stroke="#4ade80" stroke-width="2.5"/>
              <text x="111" y="236" text-anchor="middle" font-size="16" font-weight="800" fill="#15803d">C = 3 份 × 40°</text>
              <text x="111" y="270" text-anchor="middle" font-size="28" font-weight="900" fill="#16a34a">120°</text>
            </g>
          `;
        }
      },
      {
        pill: '5. 方程法对照',
        stageTitle: '两种方法打通：切蛋糕法 vs 列方程法',
        stageHint: '原来作业本上的红笔方程，和切蛋糕是一回事！',
        badge: '第 5 步 / 共 5 步 · 融会贯通',
        heading: '为什么作业本上老师写的是 9/4 x = 360？',
        talk: '看看课本上常用的<strong>列方程法</strong>：设 A = x，那么 B = 1/2 x，C = 3/4 x。<br>把它们通分加起来：<strong>x + 1/2 x + 3/4 x = 9/4 x = 360°</strong>！<br>你看懂那个 <strong>9/4</strong> 了吗？就是把 A 当成 <strong>4 份</strong>，三个加起来一共 <strong>9 份</strong>呀！两种方法本质完全一样！',
        speech: '第五步，把切蛋糕法和作业本上的方程法打通。设A为x，B是二分之一x，C是四分之三x，加起来等于四分之九x等于360度。其实四分之九，指的就是A占4份、总共占9份！',
        formulas: [
          `解：设 A 扇形圆心角为 x°`,
          `x + (1/2)x + (3/4)x = 360`,
          `(9/4)x = 360  ⇒  x = 360 × (4/9) = <span class="hl-orange">160</span>`,
          `B = <span class="hl-blue">80°</span>，C = <span class="hl-green">120°</span>`
        ],
        tip: '🏆 <strong>康宜专属大招</strong>：做填空选择题用<strong>切蛋糕份数法</strong>最快；写方程时把“中间桥梁 A”设为 x 最省事！',
        draw(svg) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">两种解法对照：其实它们说的是同一件事！</text>
            <g transform="translate(40, 78)">
              <rect x="0" y="0" width="320" height="368" rx="20" fill="#fff7ed" stroke="#fb923c" stroke-width="2.5"/>
              <rect x="0" y="0" width="320" height="52" rx="20" fill="#ea580c"/>
              <rect x="0" y="30" width="320" height="22" fill="#ea580c"/>
              <text x="160" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">🍰 方法一：切蛋糕份数法</text>
              <text x="160" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#334155">把 A 切成 4 份</text>
              <text x="160" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#1d4ed8">B 是 2 份</text>
              <text x="160" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#15803d">C 是 3 份</text>
              <line x1="35" y1="205" x2="285" y2="205" stroke="#fed7aa" stroke-width="2"/>
              <text x="160" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#c2410c">共 9 份 = 360°</text>
              <text x="160" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#c2410c">1 份 = 40°</text>
              <rect x="30" y="300" width="260" height="46" rx="12" fill="#fff" stroke="#fb923c" stroke-width="2"/>
              <text x="160" y="330" text-anchor="middle" font-size="16" font-weight="800" fill="#ea580c">优点：纯整数心算，不易错！</text>
            </g>
            <text x="380" y="270" text-anchor="middle" font-size="30" font-weight="900" fill="#7c3aed">＝</text>
            <g transform="translate(400, 78)">
              <rect x="0" y="0" width="320" height="368" rx="20" fill="#f5f3ff" stroke="#a78bfa" stroke-width="2.5"/>
              <rect x="0" y="0" width="320" height="52" rx="20" fill="#7c3aed"/>
              <rect x="0" y="30" width="320" height="22" fill="#7c3aed"/>
              <text x="160" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">📝 方法二：设未知数 x 方程法</text>
              <text x="160" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#334155">设 A = x（也就是 4/4 x）</text>
              <text x="160" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#1d4ed8">B = 1/2 x（也就是 2/4 x）</text>
              <text x="160" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#15803d">C = 3/4 x</text>
              <line x1="35" y1="205" x2="285" y2="205" stroke="#ddd6fe" stroke-width="2"/>
              <text x="160" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#6d28d9">(9/4) x = 360°</text>
              <text x="160" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#6d28d9">x = 360 × 4/9 = 160°</text>
              <rect x="30" y="300" width="260" height="46" rx="12" fill="#fff" stroke="#a78bfa" stroke-width="2"/>
              <text x="160" y="330" text-anchor="middle" font-size="16" font-weight="800" fill="#7c3aed">优点：通用标准，考试规范！</text>
            </g>
          `;
        }
      }
    ]
  };

  /* ==================== 第 3 题：菜地安装灌溉喷头 ==================== */
  function drawGardenScene(svg, mode) {
    const S = 42, ox = 128, oy = 62, W = 12 * S, H = 8 * S;
    let grid = '';
    for (let i = 1; i < 12; i++) grid += `<line x1="${ox + i*S}" y1="${oy}" x2="${ox + i*S}" y2="${oy + H}" stroke="#bbf7d0" stroke-width="1"/>`;
    for (let j = 1; j < 8; j++) grid += `<line x1="${ox}" y1="${oy + j*S}" x2="${ox + W}" y2="${oy + j*S}" stroke="#bbf7d0" stroke-width="1"/>`;

    let overlay = '';
    let statsText = '';
    let statsColor = '#0f766e';

    if (mode === 'intro') {
      const cx = ox + 4 * S, cy = oy + 4 * S, r = 2 * S;
      overlay = `
        <circle class="spray-circle" cx="${cx}" cy="${cy}" r="${r}" fill="#38bdf8" fill-opacity="0.35" stroke="#0284c7" stroke-width="3"/>
        <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="#ea580c" stroke-width="3.5"/>
        <circle cx="${cx}" cy="${cy}" r="6" fill="#0369a1"/>
        <text x="${cx + r/2}" y="${cy - 10}" text-anchor="middle" font-size="16" font-weight="900" fill="#c2410c">半径 r</text>
        <line x1="${cx - r}" y1="${cy + r + 18}" x2="${cx + r}" y2="${cy + r + 18}" stroke="#1d4ed8" stroke-width="2.5"/>
        <text x="${cx}" y="${cy + r + 38}" text-anchor="middle" font-size="16" font-weight="800" fill="#1d4ed8">占地宽度 = 直径 2r</text>
      `;
      statsText = '菜地：长 12 m × 宽 8 m = 96 m²（喷头喷出的圆不能出绿色围栏）';
    } else if (mode === 'out') {
      const cx = ox + 6 * S, cy = oy + 4 * S, r = 5 * S;
      overlay = `
        <circle class="spray-circle" cx="${cx}" cy="${cy}" r="${r}" fill="#f87171" fill-opacity="0.28" stroke="#dc2626" stroke-width="3.5" stroke-dasharray="8 5"/>
        <circle cx="${cx}" cy="${cy}" r="6" fill="#dc2626"/>
        <text x="${cx}" y="${oy - 14}" text-anchor="middle" font-size="17" font-weight="900" fill="#dc2626">❌ 喷到菜地外面去了！（直径 10 m > 宽 8 m）</text>
        <text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="20" font-weight="900" fill="#b91c1c">r = 5 m（淘汰！）</text>
      `;
      statsText = 'r = 5 m（直径 10 m）和 r = 6 m（直径 12 m）都超过菜地宽度 8 m，直接淘汰！';
      statsColor = '#dc2626';
    } else if (mode === 'plan1') {
      const centers = [[2,2],[6,2],[10,2],[2,6],[6,6],[10,6]];
      overlay = centers.map(([mx, my], idx) => `
        <g class="spray-circle" style="animation-delay:${idx * 90}ms">
          <circle cx="${ox + mx*S}" cy="${oy + my*S}" r="${2*S}" fill="#38bdf8" fill-opacity="0.38" stroke="#0284c7" stroke-width="2.5"/>
          <circle cx="${ox + mx*S}" cy="${oy + my*S}" r="5" fill="#0369a1"/>
          <text x="${ox + mx*S}" y="${oy + my*S - 10}" text-anchor="middle" font-size="14" font-weight="800" fill="#0369a1">r=2m</text>
        </g>
      `).join('');
      statsText = '方案一（6 个 2m）：面积 75.36 m²（很满！）｜ 花费 6×20 + 6×5 = 150 元（太贵）';
      statsColor = '#0284c7';
    } else if (mode === 'plan2') {
      const centers = [[3,3],[9,3]];
      overlay = centers.map(([mx, my], idx) => `
        <g class="spray-circle" style="animation-delay:${idx * 150}ms">
          <circle cx="${ox + mx*S}" cy="${oy + my*S}" r="${3*S}" fill="#fbbf24" fill-opacity="0.38" stroke="#d97706" stroke-width="2.5"/>
          <circle cx="${ox + mx*S}" cy="${oy + my*S}" r="5" fill="#b45309"/>
          <text x="${ox + mx*S}" y="${oy + my*S - 10}" text-anchor="middle" font-size="16" font-weight="800" fill="#92400e">r=3m</text>
        </g>
      `).join('') + `
        <rect x="${ox}" y="${oy + 6*S}" width="${W}" height="${2*S}" fill="#fef2f2" fill-opacity="0.65" stroke="#fca5a5" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="${ox + W/2}" y="${oy + 7*S + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#b91c1c">底下空出 2 米宽，什么喷头都塞不进去，太浪费啦！</text>
      `;
      statsText = '方案二（2 个 3m）：面积仅 56.52 m²（太小！）｜ 花费 2×25 + 2×5 = 60 元';
      statsColor = '#b45309';
    } else {
      overlay = `
        <line x1="${ox + 8*S}" y1="${oy}" x2="${ox + 8*S}" y2="${oy + H}" stroke="#16a34a" stroke-width="3" stroke-dasharray="8 5"/>
        <g class="spray-circle">
          <circle cx="${ox + 4*S}" cy="${oy + 4*S}" r="${4*S}" fill="#22c55e" fill-opacity="0.34" stroke="#15803d" stroke-width="3.5"/>
          <circle cx="${ox + 4*S}" cy="${oy + 4*S}" r="6" fill="#15803d"/>
          <text x="${ox + 4*S}" y="${oy + 4*S - 16}" text-anchor="middle" font-size="20" font-weight="900" fill="#14532d">1 个大喷头 (r = 4 m)</text>
          <text x="${ox + 4*S}" y="${oy + 4*S + 26}" text-anchor="middle" font-size="16" font-weight="800" fill="#166534">面积 50.24 m² ＝ 4 个小圆！</text>
        </g>
        <g class="spray-circle" style="animation-delay:220ms">
          <circle cx="${ox + 10*S}" cy="${oy + 2*S}" r="${2*S}" fill="#38bdf8" fill-opacity="0.42" stroke="#0284c7" stroke-width="3"/>
          <circle cx="${ox + 10*S}" cy="${oy + 2*S}" r="5" fill="#0369a1"/>
          <text x="${ox + 10*S}" y="${oy + 2*S - 10}" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">r = 2 m</text>
          <text x="${ox + 10*S}" y="${oy + 2*S + 22}" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1">12.56 m²</text>
        </g>
        <g class="spray-circle" style="animation-delay:380ms">
          <circle cx="${ox + 10*S}" cy="${oy + 6*S}" r="${2*S}" fill="#38bdf8" fill-opacity="0.42" stroke="#0284c7" stroke-width="3"/>
          <circle cx="${ox + 10*S}" cy="${oy + 6*S}" r="5" fill="#0369a1"/>
          <text x="${ox + 10*S}" y="${oy + 6*S - 10}" text-anchor="middle" font-size="15" font-weight="900" fill="#0369a1">r = 2 m</text>
          <text x="${ox + 10*S}" y="${oy + 6*S + 22}" text-anchor="middle" font-size="13" font-weight="700" fill="#0369a1">12.56 m²</text>
        </g>
      `;
      statsText = '🏆 最佳方案（1个4m + 2个2m）：面积 75.36 m²（满格！）｜ 花费 30+40+15 = 85 元（狂省65元）';
      statsColor = '#15803d';
    }

    svg.innerHTML = `
      <rect x="0" y="0" width="760" height="450" rx="16" fill="#fafcff"/>
      <rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="#ecfdf5" stroke="#16a34a" stroke-width="4" rx="4"/>
      ${grid}
      <text x="${ox + W/2}" y="${oy - 14}" text-anchor="middle" font-size="16" font-weight="800" fill="#15803d" opacity="${mode === 'out' ? 0 : 1}">←——— 菜地长 12 m ———→</text>
      <text x="${ox - 24}" y="${oy + H/2}" text-anchor="middle" font-size="16" font-weight="800" fill="#15803d" transform="rotate(-90 ${ox - 24} ${oy + H/2})">← 宽 8 m →</text>
      ${overlay}
      <rect x="36" y="408" width="688" height="34" rx="10" fill="#f1f5f9"/>
      <text x="380" y="431" text-anchor="middle" font-size="15" font-weight="800" fill="${statsColor}">${statsText}</text>
    `;
  }

  const Q3 = {
    id: 'q3-sprinklers',
    num: 3,
    source: '3.jpg · 第12题',
    title: '菜地安装自动灌溉喷头',
    category: '圆的面积',
    icon: '💦',
    accent: '#0d9488',
    accentBg: '#f0fdfa',
    summary: '12m×8m菜地如何装喷头才能不重叠不出界、浇得最大又省钱',
    viewBox: '0 0 760 450',
    altMethod: {
      title: '巧算秘籍：方中圆“78.5% 黄金占比法”（免算复杂小数！）',
      desc: '不用反复算 3.14 × r²，只要记住六年级经典几何结论，5 秒就能锁定最佳方案！',
      steps: [
        '【黄金结论】任何一个圆，面积永远占它外切正方形面积的 <span class="hl-green">π/4 ≈ 78.5%</span>！',
        '所以只要能把 12×8 的长方形严丝合缝切成若干个正方形来放圆，不管切大还是切小，<b>总喷洒面积永远都是 96 × 78.5% = 75.36 m²</b>！',
        '要想既拿满 75.36 m² 又花钱最少，策略就一句话：<b>正方形尽量切大（喷头个数越少越省钱）</b>！',
        '12×8 最多能切出 1 个 8×8（装 1 个 4m 喷头）+ 2 个 4×4（装 2 个 2m 喷头），总共只要 3 个喷头 = 85 元，直接秒杀！'
      ]
    },
    quiz: {
      question: '如果菜地变成<b>长 16 m、宽 8 m</b>，使用同样的喷头和水管（4 m 喷头 30 元/个，水管每根 5 元），在不重叠不出界的前提下，达到最大喷洒面积<b>最少需要花多少元</b>？',
      answer: '70',
      unit: '元',
      hint: '16 × 8 刚好能严丝合缝切成 2 个 8 × 8 的大正方形！每个大正方形装 1 个 4 m 喷头 + 1 根水管。',
      explain: '装 2 个 4 m 喷头 + 2 根水管：2 × (30 + 5) = 70 元，面积占满 78.5%！'
    },
    problemHtml: `王伯伯家有一块长方形菜地，<b>长 12 m，宽 8 m</b>，他想给菜地安装自动灌溉喷头（如图，喷洒面为圆形）。经询问商家，有最远喷射 <span class="hl-blue">2 m（20 元/个）</span>、<span class="hl-blue">3 m（25 元/个）</span>、<span class="hl-blue">4 m（30 元/个）</span>、<span class="hl-red">5 m（35 元/个）</span>、<span class="hl-red">6 m（40 元/个）</span> 的喷头，连接水管每根 <span class="hl-orange">5 元</span>。王伯伯想了想，决定考虑 4 个因素：<span class="hl-green">喷洒面积不重叠，不能喷到菜地外，尽可能喷的面积大，花钱较少</span>。那么他该怎样给菜地安装自动灌溉喷头呢？计算并简单说说这样安装的理由。`,
    steps: [
      {
        pill: '1. 读懂半径和直径',
        stageTitle: '先把“最远喷射距离”翻译成圆的半径！',
        stageHint: '菜地长 12 m，宽 8 m（每小格代表 1 m）',
        badge: '第 1 步 / 共 5 步 · 关键概念转化',
        heading: '喷头旋转一圈画个圆，喷射距离 = 半径 r！',
        talk: '先看懂两个最容易踩坑的点：<br>1. <strong>最远喷射距离 = 圆的半径 r</strong>，所以一个喷头占地的宽度是<strong>直径 d = 2 × r</strong>！<br>2. 别忘了<strong>每装 1 个喷头要接 1 根 5 元的水管</strong>，所以喷头越少，省的水管钱也越多！',
        speech: '第一步，先看懂题目里的两个关键点。喷头最远喷射的距离就是圆的半径，所以占地宽度是直径，等于半径乘2。另外，每装1个喷头就要多接1根5元的水管。',
        formulas: [
          `菜地总面积 = 12 × 8 = <span class="hl-green">96 m²</span>`,
          `喷头占地宽度 = 直径 d = 2 × 半径 r`,
          `总花费 = 喷头总价 + 喷头个数 × <span class="hl-orange">5 元（水管）</span>`
        ],
        tip: '💡 <strong>菜地宽只有 8 m</strong>：记住这个红线！任何喷头的直径只要超过 8 m，水就会喷到菜地外面去！',
        draw: (svg) => drawGardenScene(svg, 'intro')
      },
      {
        pill: '2. 淘汰出界大喷头',
        stageTitle: '试装 5 m 和 6 m 喷头：水花直接喷出围栏！',
        stageHint: '红色区域表示喷到了菜地外面（违规）',
        badge: '第 2 步 / 共 5 步 · 先排除违规选项',
        heading: '5 m 和 6 m 的喷头，放进去就出界，直接淘汰！',
        talk: '看看商家卖的 5 种喷头：<br>• <strong>5 m 喷头</strong>：直径 = 5 × 2 = <span class="hl-red">10 m > 8 m</span>，上下都喷到菜地外面去了！❌<br>• <strong>6 m 喷头</strong>：直径 = 6 × 2 = <span class="hl-red">12 m > 8 m</span>，更出界！❌<br>所以只能在 <strong>2 m、3 m、4 m</strong> 这三种里选！',
        speech: '第二步，先淘汰出界的大喷头。菜地宽只有8米，5米喷头的直径是10米，6米喷头的直径是12米，都会喷到菜地外面，直接淘汰！只剩下2米、3米、4米三种可以选。',
        formulas: [
          `r = 5 m ⇒ 直径 10 m > 8 m <span class="hl-red">（出界，淘汰 ✗）</span>`,
          `r = 6 m ⇒ 直径 12 m > 8 m <span class="hl-red">（出界，淘汰 ✗）</span>`,
          `可用候选：<span class="hl-blue">r = 2 m (d=4m)</span>、<span class="hl-blue">3 m (d=6m)</span>、<span class="hl-blue">4 m (d=8m)</span>`
        ],
        tip: '💡 <strong>缩小范围</strong>：一下排除了两个，接下来我们就在菜地里实地摆一摆剩下的三种喷头！',
        draw: (svg) => drawGardenScene(svg, 'out')
      },
      {
        pill: '3. 试装单一款式',
        stageTitle: '先试“全用 2 m”和“全用 3 m”，看看表现如何',
        stageHint: '点击下方按钮可切换对比方案一和方案二',
        badge: '第 3 步 / 共 5 步 · 单一喷头方案对比',
        heading: '全用 2 m 喷得很满但太贵，全用 3 m 浪费一大条！',
        talk: '• <strong>方案一（6 个 2 m 小喷头）</strong>：横排 3 个、竖排 2 个，正好塞满 6 个！喷洒面积高达 <span class="hl-green">75.36 m²</span>，但买 6 个喷头 + 6 根水管要花 <span class="hl-red">150 元</span>，有点贵。<br>• <strong>方案二（2 个 3 m 中喷头）</strong>：直径 6 m，菜地只够横排 2 个，上面空出 2 米宽啥也装不了，面积只有 <span class="hl-orange">56.52 m²</span>。',
        speech: '第三步，试装单一款式。方案一用6个2米小喷头，面积很大有75.36平方米，但要花150元太贵了。方案二用2个3米中喷头，只花60元，但面积只有56.52平方米，留出了一大片干土。',
        formulas: [
          `方案一（6个2m）：面积 = 6×3.14×2² = <span class="hl-green">75.36 m²</span>，花 6×(20+5) = <span class="hl-red">150元</span>`,
          `方案二（2个3m）：面积 = 2×3.14×3² = <span class="hl-orange">56.52 m²</span>，花 2×(25+5) = 60元`
        ],
        tip: '🤔 <strong>思考一下</strong>：有没有一种办法，既能喷出 <strong>75.36 m²</strong> 这么大的面积，又不用花 150 元那么多钱呢？',
        switcher: [
          { key: 'plan1', label: '方案一：6 个 2m（150元）' },
          { key: 'plan2', label: '方案二：2 个 3m（60元）' }
        ],
        defaultMode: 'plan1',
        draw: (svg, ctx) => drawGardenScene(svg, ctx.mode || 'plan1')
      },
      {
        pill: '4. 神奇大小混搭！',
        stageTitle: '🏆 绝妙方案：1 个 4 m 大喷头 + 2 个 2 m 小喷头！',
        stageHint: '看左边 4 个小圆怎么合体变成 1 个大圆！',
        badge: '第 4 步 / 共 5 步 · 几何魔法时刻',
        heading: '把左边 4 个小喷头，换成 1 个 4 m 大喷头！',
        talk: '把 12 × 8 的菜地切开看：左边是一个 <strong>8 × 8 的大正方形</strong>，右边是两个 <strong>4 × 4 的小正方形</strong>！<br><strong>神奇的几何秘密</strong>：在 8 × 8 正方形里，<strong>1 个半径 4 m 的大圆</strong>（3.14×16 = 50.24 m²），面积和 <strong>4 个半径 2 m 的小圆</strong>（4×3.14×4 = 50.24 m²）<strong>一模一样大！</strong><br>右边再装 2 个 2 m 小喷头，总面积还是满格 <span class="hl-green">75.36 m²</span>，但总花费骤降到 <span class="hl-green">85 元</span>，狂省 65 元！',
        speech: '第四步，神奇的混搭方案！把菜地分成左边8乘8的大正方形，装1个4米大喷头；右边装2个2米小喷头。神奇的是，1个半径4米的大圆，面积正好等于4个半径2米的小圆！所以总面积还是最大的75.36平方米，但总共只要花85元，比方案一省了65元！',
        formulas: [
          `面积：3.14×4² + 2×3.14×2² = 50.24 + 25.12 = <span class="hl-green">75.36 m²</span>`,
          `花费：30 + 2×20 + 3×5（3根水管）= <span class="hl-green">85 元</span>`
        ],
        tip: '✨ <strong>六年级必背几何秘密</strong>：正方形里画 1 个大圆，和把正方形分成 4 个小正方形各画 1 个小圆，<strong>圆的总面积完全相等</strong>（都占正方形的 78.5%）！',
        draw: (svg) => drawGardenScene(svg, 'plan3')
      },
      {
        pill: '5. 完整对比与答题',
        stageTitle: '自由沙盘：点下方按钮，随时切换 4 种方案对比！',
        stageHint: '面积最大 + 花钱较少 = 最佳方案',
        badge: '第 5 步 / 共 5 步 · 总结与规范作答',
        heading: '最佳答案：装 1 个 4 m 喷头 + 2 个 2 m 喷头！',
        talk: '把所有合法方案放在一张表里比一比，一眼看出冠军！（注：1 个 4 m + 1 个 3 m 放不下，圆心距离不够 4+3=7 m，会重叠。）',
        speech: '最后一步总结对比。在所有不重叠、不出界的方案中，安装1个4米喷头和2个2米喷头，喷洒面积最大达到75.36平方米，且只需要花85元，既省钱又浇得多，是最棒的方案！',
        tableHTML: `
          <table class="cmp">
            <thead><tr><th>方案</th><th>喷洒面积</th><th>总花费(含水管)</th><th>评价</th></tr></thead>
            <tbody>
              <tr><td>6 个 2 m</td><td>75.36 m²</td><td>150 元</td><td>面积大但太贵</td></tr>
              <tr><td>2 个 3 m</td><td>56.52 m²</td><td>60 元</td><td>便宜但面积小</td></tr>
              <tr class="best-row"><td>1 个 4m + 2 个 2m</td><td>75.36 m²</td><td>85 元</td><td>🏆 最佳方案！</td></tr>
            </tbody>
          </table>
        `,
        formulas: [
          `答：安装 <span class="hl-green">1 个 4 m 喷头</span>和 <span class="hl-green">2 个 2 m 喷头</span>。`,
          `理由：不重叠不出界，面积最大（75.36 m²），仅需 85 元，省 65 元。`
        ],
        tip: '🏆 <strong>康宜专属大招</strong>：遇到“圆装进长方形”的问题，先看<strong>宽</strong>限制最大直径，再想<strong>能不能用 1 个大圆代替 4 个小圆</strong>，面积不变还能省钱！',
        switcher: [
          { key: 'out', label: '❌ 5m 喷头（出界）', cls: 'bad' },
          { key: 'plan1', label: '方案一：6 个 2m（150元）' },
          { key: 'plan2', label: '方案二：2 个 3m（60元）' },
          { key: 'plan3', label: '🏆 1个4m + 2个2m（85元）', cls: 'best' }
        ],
        defaultMode: 'plan3',
        draw: (svg, ctx) => drawGardenScene(svg, ctx.mode || 'plan3')
      }
    ]
  };

  /* ==================== 第 4 题：进制与同余魔法 ==================== */
  const Q4 = {
    id: 'q4-base-mod7',
    num: 4,
    source: '家长来题 · 第16题',
    title: '进制转换与除以7余数相同',
    category: '数论与进制',
    icon: '🔢',
    accent: '#2563eb',
    accentBg: '#eff6ff',
    summary: '五进制 (a2b)₅ 与八进制 (b7)₈ 除以 7 余数相同，巧用“作差消 b”秒求 a',
    viewBox: '0 0 760 490',
    altMethod: {
      title: '填空题 10 秒秒杀巧算：特殊值代入法（直接令 b = 1！）',
      desc: '考试遇到这类填空题，既然题目只问 a 的值且答案唯一，说明 b 取几都不影响答案！',
      steps: [
        '直接挑最简单合法的正整数：<span class="hl-blue">令 b = 1</span>！',
        '算出八进制 (17)₈ = 1×8 + 7 = 15，15 ÷ 7 = 2 … <span class="hl-green">余 1</span>。',
        '那五进制 (a21)₅ = 25a + 10 + 1 = 25a + 11，除以 7 也要<span class="hl-green">余 1</span>！',
        '试最小的 a = 1：25×1 + 11 = 36，36 ÷ 7 = 5 … <span class="hl-green">余 1</span>！直接命中 <span class="hl-orange">a = 1</span>，全程不到 10 秒！'
      ]
    },
    quiz: {
      question: '变式挑战：若五进制三位数 <b>(a1b)₅</b> 与八进制两位数 <b>(b7)₈</b> 分别除以 <b>7</b>（a, b 均为正整数），余数相同，那么 <b>a</b> 的值是多少？',
      answer: '4',
      unit: '',
      hint: '用刚才的“特值巧算法”：直接令 b = 1！(17)₈ = 15 除以 7 余 1；试试 a = 1, 2, 3, 4 哪个让 (a11)₅ = 25a + 6 除以 7 也余 1！',
      explain: '令 b = 1，(17)₈ = 15（÷7 余 1）。当 a = 4 时，(411)₅ = 25×4 + 5 + 1 = 106，106 ÷ 7 = 15 … 1，刚好余 1！所以 a = 4！'
    },
    problemHtml: `16. 我们常把用 <i>x</i> 进制表示的数 <i>a</i> 写成 (<i>a</i>)<sub><i>x</i></sub>，例如十进制数 146，可写成 (146)<sub>10</sub>，我们知道十进制数 146 也可以表示为 1×10² + 4×10 + 6，故 (146)<sub>10</sub> = 1×10² + 4×10 + 6；又如 (1101)<sub>2</sub> = 1×2³ + 1×2² + 0×2¹ + 1×2⁰。若五进制三位数 <span class="hl-orange">(a2b)<sub>5</sub></span> 与八进制两位数 <span class="hl-blue">(b7)<sub>8</sub></span> 分别除以 <b>7</b>（<i>a</i>, <i>b</i> 均为正整数），所得到的<span class="hl-green">余数相同</span>，则 <b><i>a</i></b> 的值为 ______。`,
    steps: [
      {
        pill: '1. 读懂进制与范围',
        stageTitle: '什么是五进制、八进制？其实就是“打包规则”！',
        stageHint: '先挖出隐藏条件：a 只能是 1、2、3、4',
        badge: '第 1 步 / 共 5 步 · 读懂新概念 + 挖隐藏范围',
        heading: '五进制里“满 5 进 1”，所以 a 只能是 1、2、3、4！',
        talk: '别被“五进制、八进制”吓到，它们就像<strong>不同的装糖盒子</strong>：<br>• 平时用的<strong>十进制</strong>：满 10 颗装一盒，数字只能写 0~9。<br>• <strong>五进制</strong>：满 5 颗装一小盒，满 5 小盒装一大箱（25 颗），所以每一位上的数字<strong>必须小于 5</strong>！<br>• 题目又说 <i>a</i>, <i>b</i> 都是<strong>正整数</strong>（不能是 0），所以 <span class="hl-orange">a 只能是 1、2、3、4</span>！',
        speech: '第一步，先看懂什么是五进制，再挖出隐藏范围。五进制就是满5进1，所以每一位上的数字必须小于5。题目又说a和b都是正整数，所以a只能是1、2、3、4这四个数里的一个！',
        formulas: [
          `五进制每位数字 < 5，且 a、b 为正整数`,
          `隐藏线索：<span class="hl-orange">a ∈ {1, 2, 3, 4}</span>，b ∈ {1, 2, 3, 4}`
        ],
        tip: '💡 <strong>先圈范围</strong>：答案只可能在 <strong>1、2、3、4</strong> 这四个数里，范围一下子缩得超级小！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">进制其实就是“每几颗糖打一包”的规则！</text>

            <!-- Base 5 card -->
            <g id="b5card" opacity="${ctx.animate ? 0 : 1}">
              <rect x="46" y="74" width="320" height="220" rx="20" fill="#fff7ed" stroke="#fb923c" stroke-width="2.5"/>
              <rect x="46" y="74" width="320" height="48" rx="20" fill="#ea580c"/>
              <rect x="46" y="102" width="320" height="20" fill="#ea580c"/>
              <text x="206" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">📦 五进制 (a 2 b)₅ · 满 5 进 1</text>

              <rect x="70" y="142" width="80" height="72" rx="12" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
              <text x="110" y="175" text-anchor="middle" font-size="24" font-weight="900" fill="#c2410c">a</text>
              <text x="110" y="201" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">× 25 (5²)</text>

              <rect x="166" y="142" width="80" height="72" rx="12" fill="#ffedd5" stroke="#fb923c" stroke-width="2"/>
              <text x="206" y="175" text-anchor="middle" font-size="24" font-weight="900" fill="#c2410c">2</text>
              <text x="206" y="201" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">× 5 (5¹)</text>

              <rect x="262" y="142" width="80" height="72" rx="12" fill="#fff" stroke="#fb923c" stroke-width="2"/>
              <text x="302" y="175" text-anchor="middle" font-size="24" font-weight="900" fill="#c2410c">b</text>
              <text x="302" y="201" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">× 1 (5⁰)</text>

              <text x="206" y="256" text-anchor="middle" font-size="15.5" font-weight="800" fill="#c2410c">每位数字必须 &lt; 5！</text>
              <text x="206" y="280" text-anchor="middle" font-size="14" font-weight="700" fill="#7c2d12">不能出现 5、6、7、8、9</text>
            </g>

            <!-- Base 8 card -->
            <g id="b8card" opacity="${ctx.animate ? 0 : 1}">
              <rect x="394" y="74" width="320" height="220" rx="20" fill="#eff6ff" stroke="#60a5fa" stroke-width="2.5"/>
              <rect x="394" y="74" width="320" height="48" rx="20" fill="#2563eb"/>
              <rect x="394" y="102" width="320" height="20" fill="#2563eb"/>
              <text x="554" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">📦 八进制 (b 7)₈ · 满 8 进 1</text>

              <rect x="448" y="142" width="96" height="72" rx="12" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
              <text x="496" y="175" text-anchor="middle" font-size="24" font-weight="900" fill="#1d4ed8">b</text>
              <text x="496" y="201" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1e3a8a">× 8 (8¹)</text>

              <rect x="564" y="142" width="96" height="72" rx="12" fill="#fff" stroke="#60a5fa" stroke-width="2"/>
              <text x="612" y="175" text-anchor="middle" font-size="24" font-weight="900" fill="#1d4ed8">7</text>
              <text x="612" y="201" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1e3a8a">× 1 (8⁰)</text>

              <text x="554" y="256" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1d4ed8">每位数字必须 &lt; 8！</text>
              <text x="554" y="280" text-anchor="middle" font-size="14" font-weight="700" fill="#1e3a8a">个位是 7（合法），b 也要 &lt; 5</text>
            </g>

            <!-- Candidate pool -->
            <g id="candBox" opacity="${ctx.animate ? 0 : 1}">
              <rect x="80" y="325" width="600" height="125" rx="20" fill="#f0fdf4" stroke="#86efac" stroke-width="2.5"/>
              <text x="380" y="362" text-anchor="middle" font-size="19" font-weight="800" fill="#166534">🎯 锁定正整数 a 的全部候选（只有 4 个！）：</text>
              ${[1, 2, 3, 4].map((n, i) => `
                <rect x="${185 + i * 105}" y="382" width="76" height="48" rx="12" fill="#ea580c"/>
                <text x="${223 + i * 105}" y="414" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">a = ${n}</text>
              `).join('')}
            </g>
          `;
          if (!ctx.animate) return;
          ['#b5card', '#b8card', '#candBox'].forEach((sel, idx) => {
            ctx.later(() => {
              const el = svg.querySelector(sel);
              if (el) { el.setAttribute('opacity', '1'); el.classList.add('pop-in'); }
            }, 180 + idx * 450);
          });
        }
      },
      {
        pill: '2. 拆箱变十进制',
        stageTitle: '照着题目的例子，把两个数都“拆箱”变成十进制！',
        stageHint: '用我们最熟悉的普通数来算',
        badge: '第 2 步 / 共 5 步 · 翻译成普通十进制数',
        heading: '照葫芦画瓢展开，两个怪数瞬间变熟悉！',
        talk: '题目贴心地给了例子：(1101)₂ = 1×2³ + 1×2² + 0×2¹ + 1×2⁰。<br>我们照葫芦画瓢，把两个数都<strong>拆箱</strong>成普通十进制数：<br>• <span class="hl-orange">(a2b)₅</span> = a×5² + 2×5¹ + b×5⁰ = <strong>25a + 10 + b</strong><br>• <span class="hl-blue">(b7)₈</span> = b×8¹ + 7×8⁰ = <strong>8b + 7</strong>',
        speech: '第二步，照着题目给的例子，把两个数展开成我们熟悉的十进制数。五进制的a2b，等于25a加10加b；八进制的b7，等于8b加7。',
        formulas: [
          `<span class="hl-orange">(a2b)₅</span> = a×25 + 2×5 + b×1 = <span class="hl-orange">25a + 10 + b</span>`,
          `<span class="hl-blue">(b7)₈</span> = b×8 + 7×1 = <span class="hl-blue">8b + 7</span>`
        ],
        tip: '💡 <strong>提醒一个小细节</strong>：任何非零数的 0 次方都是 <strong>1</strong>（所以 5⁰ = 1，8⁰ = 1），个位直接乘 1 就行啦！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">把两个不同进制的数，统一“翻译”成普通十进制！</text>

            <!-- Row 1: Base 5 -->
            <g id="exp1" opacity="${ctx.animate ? 0 : 1}">
              <rect x="44" y="80" width="672" height="165" rx="20" fill="#fff7ed" stroke="#fb923c" stroke-width="2.5"/>
              <rect x="68" y="106" width="128" height="60" rx="14" fill="#ea580c"/>
              <text x="132" y="144" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">(a 2 b)₅</text>
              <text x="225" y="144" text-anchor="middle" font-size="28" font-weight="900" fill="#ea580c">＝</text>

              <rect x="255" y="102" width="130" height="68" rx="12" fill="#fff" stroke="#fdba74" stroke-width="2"/>
              <text x="320" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#64748b">a × 5²</text>
              <text x="320" y="158" text-anchor="middle" font-size="21" font-weight="900" fill="#c2410c">25a</text>

              <text x="403" y="144" text-anchor="middle" font-size="22" font-weight="900" fill="#ea580c">＋</text>

              <rect x="422" y="102" width="120" height="68" rx="12" fill="#fff" stroke="#fdba74" stroke-width="2"/>
              <text x="482" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#64748b">2 × 5¹</text>
              <text x="482" y="158" text-anchor="middle" font-size="21" font-weight="900" fill="#c2410c">10</text>

              <text x="560" y="144" text-anchor="middle" font-size="22" font-weight="900" fill="#ea580c">＋</text>

              <rect x="578" y="102" width="110" height="68" rx="12" fill="#fff" stroke="#fdba74" stroke-width="2"/>
              <text x="633" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#64748b">b × 5⁰</text>
              <text x="633" y="158" text-anchor="middle" font-size="21" font-weight="900" fill="#c2410c">b</text>

              <text x="380" y="218" text-anchor="middle" font-size="21" font-weight="900" fill="#c2410c">第一个数 ＝ 25a ＋ 10 ＋ b</text>
            </g>

            <!-- Row 2: Base 8 -->
            <g id="exp2" opacity="${ctx.animate ? 0 : 1}">
              <rect x="44" y="275" width="672" height="165" rx="20" fill="#eff6ff" stroke="#60a5fa" stroke-width="2.5"/>
              <rect x="68" y="301" width="128" height="60" rx="14" fill="#2563eb"/>
              <text x="132" y="339" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">(b 7)₈</text>
              <text x="225" y="339" text-anchor="middle" font-size="28" font-weight="900" fill="#2563eb">＝</text>

              <rect x="275" y="297" width="170" height="68" rx="12" fill="#fff" stroke="#93c5fd" stroke-width="2"/>
              <text x="360" y="327" text-anchor="middle" font-size="16" font-weight="700" fill="#64748b">b × 8¹</text>
              <text x="360" y="353" text-anchor="middle" font-size="21" font-weight="900" fill="#1d4ed8">8b</text>

              <text x="472" y="339" text-anchor="middle" font-size="22" font-weight="900" fill="#2563eb">＋</text>

              <rect x="500" y="297" width="170" height="68" rx="12" fill="#fff" stroke="#93c5fd" stroke-width="2"/>
              <text x="585" y="327" text-anchor="middle" font-size="16" font-weight="700" fill="#64748b">7 × 8⁰</text>
              <text x="585" y="353" text-anchor="middle" font-size="21" font-weight="900" fill="#1d4ed8">7</text>

              <text x="380" y="413" text-anchor="middle" font-size="21" font-weight="900" fill="#1d4ed8">第二个数 ＝ 8b ＋ 7</text>
            </g>
          `;
          if (!ctx.animate) return;
          ['#exp1', '#exp2'].forEach((sel, idx) => {
            ctx.later(() => {
              const el = svg.querySelector(sel);
              if (el) { el.setAttribute('opacity', '1'); el.classList.add('fade-in'); }
            }, 200 + idx * 600);
          });
        }
      },
      {
        pill: '3. 余数相同就相减',
        stageTitle: '数论大招：两个数除以 7 余数相同 ⇒ 它们的差一定是 7 的倍数！',
        stageHint: '用“7 颗糖装一袋”一眼看懂为什么',
        badge: '第 3 步 / 共 5 步 · 同余相减魔法',
        heading: '把两个数相减，多余的“零头”刚好抵消！',
        talk: '想象两堆糖，按<strong>每 7 颗装一袋</strong>来分：<br>两堆糖最后剩下的<strong>零头（余数）一模一样</strong>！<br>那把两堆糖<strong>相减</strong>，一样的零头咔嚓抵消掉了，剩下的差就全是一整袋一整袋的——也就是<strong>一定是 7 的倍数</strong>！<br>来相减：<strong>(25a + 10 + b) - (8b + 7) = 25a + 3 - 7b</strong>！',
        speech: '第三步，用超好用的同余大招！两个数除以7余数相同，就像两堆糖按7颗一袋分，剩下的零头一样多。把它们一相减，零头互相抵消，差一定是7的倍数！一减得到25a加3减7b。',
        formulas: [
          `两数之差 = (<span class="hl-orange">25a + 10 + b</span>) - (<span class="hl-blue">8b + 7</span>)`,
          `= <span class="hl-purple">25a + 3 - 7b</span>  ← 一定是 <span class="hl-green">7 的倍数</span>！`
        ],
        tip: '💡 <strong>六年级必背黄金结论</strong>：如果 A 和 B 除以同一个数 m 余数相同，那么 <strong>A - B 一定能被 m 整除</strong>！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">为什么“除以 7 余数相同”，相减就一定是 7 的倍数？</text>

            <!-- Heap 1 -->
            <g transform="translate(55, 72)">
              <text x="0" y="34" font-size="18" font-weight="800" fill="#c2410c">数① (25a+10+b)：</text>
              ${[0,1,2,3].map(i => `
                <rect x="${175 + i*84}" y="6" width="74" height="44" rx="10" fill="#fed7aa" stroke="#ea580c" stroke-width="2"/>
                <text x="${212 + i*84}" y="34" text-anchor="middle" font-size="15" font-weight="800" fill="#9a3412">7颗/袋</text>
              `).join('')}
              <rect x="520" y="6" width="110" height="44" rx="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>
              <text x="575" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#854d0e">余数 r 颗</text>
            </g>

            <!-- Heap 2 -->
            <g transform="translate(55, 144)">
              <text x="0" y="34" font-size="18" font-weight="800" fill="#1d4ed8">数② (8b + 7)：</text>
              ${[0,1].map(i => `
                <rect x="${175 + i*84}" y="6" width="74" height="44" rx="10" fill="#bfdbfe" stroke="#2563eb" stroke-width="2"/>
                <text x="${212 + i*84}" y="34" text-anchor="middle" font-size="15" font-weight="800" fill="#1e3a8a">7颗/袋</text>
              `).join('')}
              <rect x="520" y="6" width="110" height="44" rx="10" fill="#fef08a" stroke="#ca8a04" stroke-width="2.5"/>
              <text x="575" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#854d0e">余数 r 颗</text>
            </g>

            <!-- Cancel out highlight -->
            <g id="cancelR" opacity="${ctx.animate ? 0 : 1}">
              <line x1="570" y1="74" x2="688" y2="196" stroke="#dc2626" stroke-width="4"/>
              <line x1="688" y1="74" x2="570" y2="196" stroke="#dc2626" stroke-width="4"/>
              <rect x="530" y="206" width="198" height="32" rx="16" fill="#fee2e2"/>
              <text x="629" y="228" text-anchor="middle" font-size="14.5" font-weight="800" fill="#b91c1c">相减后，余数 r 抵消！</text>
            </g>

            <!-- Subtraction Result -->
            <g id="subRes" opacity="${ctx.animate ? 0 : 1}">
              <rect x="60" y="268" width="640" height="184" rx="20" fill="#f5f3ff" stroke="#a78bfa" stroke-width="2.5"/>
              <text x="380" y="308" text-anchor="middle" font-size="18" font-weight="800" fill="#5b21b6">把两个十进制式子直接相减：</text>
              <text x="380" y="352" text-anchor="middle" font-size="22" font-weight="900" fill="#1e293b">
                (25a + 10 + b) － (8b + 7)
              </text>
              <text x="380" y="396" text-anchor="middle" font-size="26" font-weight="900" fill="#7c3aed">
                ＝ 25a ＋ 3 － 7b
              </text>
              <text x="380" y="432" text-anchor="middle" font-size="17" font-weight="800" fill="#15803d">
                ✅ 这个结果一定是 7 的倍数！
              </text>
            </g>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const el = svg.querySelector('#cancelR');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('pop-in'); }
          }, 420);
          ctx.later(() => {
            const el = svg.querySelector('#subRes');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('fade-in'); }
          }, 950);
        }
      },
      {
        pill: '4. 扔掉7的倍数消b',
        stageTitle: '最爽的一步：把 7 的倍数扔进口袋，b 竟然自动消失了！',
        stageHint: '把 25a 拆成 21a + 4a，再把 21a 和 -7b 全扔掉',
        badge: '第 4 步 / 共 5 步 · 化简消元魔法',
        heading: '根本不用管 b 是几！扔掉 7 的倍数，只剩 4a + 3！',
        talk: '盯住 <strong>25a + 3 - 7b</strong>，我们要让它是 7 的倍数：<br>1. <strong>-7b</strong> 本身自带“×7”，不管 b 是几，它永远是 7 的倍数，<strong>直接扔进“7的倍数大口袋”</strong>！<br>2. 把 <strong>25a</strong> 拆成 <strong>21a + 4a</strong>（因为 21 = 3×7），<strong>21a</strong> 也是 7 的倍数，<strong>也扔进口袋</strong>！<br>3. 哇！口袋外面只剩下干干净净的 <span class="hl-orange">4a + 3</span>！只要它能被 7 整除就行！',
        speech: '第四步，最神奇的消元魔法！看25a加3减7b：不管b是几，7b永远是7的倍数，直接扔掉；把25a拆成21a加4a，21a也是7的倍数，也扔掉！最后只剩下4a加3，只要4a加3是7的倍数就搞定啦！',
        formulas: [
          `25a + 3 - 7b = (<span class="hl-green">21a - 7b</span>) + (<span class="hl-orange">4a + 3</span>)`,
          `因为 <span class="hl-green">21a - 7b = 7×(3a - b)</span> 一定是 7 的倍数`,
          `所以只需：<span class="hl-orange">4a + 3</span> 是 <span class="hl-green">7 的倍数</span>！`
        ],
        tip: '✨ <strong>豁然开朗</strong>：这就是为什么题目里有两个字母 a 和 b，却只问你 a 是多少——因为 b 在除以 7 的世界里被完美消掉了！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">把 25a + 3 - 7b 拆开，把“7 的倍数”全扔进绿口袋！</text>

            <!-- Split pieces -->
            <g transform="translate(55, 76)">
              <rect x="0" y="0" width="145" height="68" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
              <text x="72" y="32" text-anchor="middle" font-size="22" font-weight="900" fill="#15803d">21a</text>
              <text x="72" y="55" text-anchor="middle" font-size="13" font-weight="700" fill="#166534">= 7 × 3a</text>

              <text x="166" y="42" text-anchor="middle" font-size="24" font-weight="900" fill="#64748b">＋</text>

              <rect x="188" y="0" width="135" height="68" rx="14" fill="#ffedd5" stroke="#ea580c" stroke-width="3"/>
              <text x="255" y="32" text-anchor="middle" font-size="24" font-weight="900" fill="#c2410c">4a</text>
              <text x="255" y="55" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">25a 拆剩的</text>

              <text x="344" y="42" text-anchor="middle" font-size="24" font-weight="900" fill="#64748b">＋</text>

              <rect x="366" y="0" width="110" height="68" rx="14" fill="#ffedd5" stroke="#ea580c" stroke-width="3"/>
              <text x="421" y="32" text-anchor="middle" font-size="24" font-weight="900" fill="#c2410c">3</text>
              <text x="421" y="55" text-anchor="middle" font-size="13" font-weight="700" fill="#9a3412">10 - 7 = 3</text>

              <text x="496" y="42" text-anchor="middle" font-size="24" font-weight="900" fill="#64748b">－</text>

              <rect x="518" y="0" width="132" height="68" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>
              <text x="584" y="32" text-anchor="middle" font-size="22" font-weight="900" fill="#15803d">7b</text>
              <text x="584" y="55" text-anchor="middle" font-size="13" font-weight="700" fill="#166534">= 7 × b</text>
            </g>

            <!-- Arrows -->
            <path d="M 127 152 Q 140 215 190 250" fill="none" stroke="#16a34a" stroke-width="3.5" stroke-dasharray="6 4"/>
            <path d="M 639 152 Q 610 215 330 250" fill="none" stroke="#16a34a" stroke-width="3.5" stroke-dasharray="6 4"/>
            <path d="M 380 152 L 510 250" fill="none" stroke="#ea580c" stroke-width="3.5"/>

            <!-- Green Bag -->
            <g id="greenBag" opacity="${ctx.animate ? 0 : 1}">
              <rect x="65" y="255" width="290" height="190" rx="22" fill="#f0fdf4" stroke="#4ade80" stroke-width="3"/>
              <text x="210" y="294" text-anchor="middle" font-size="19" font-weight="900" fill="#15803d">🗑️ 7 的倍数大口袋</text>
              <rect x="105" y="314" width="210" height="48" rx="12" fill="#dcfce7" stroke="#22c55e" stroke-width="2"/>
              <text x="210" y="346" text-anchor="middle" font-size="20" font-weight="900" fill="#166534">21a － 7b</text>
              <text x="210" y="394" text-anchor="middle" font-size="15.5" font-weight="700" fill="#166534">永远都能被 7 整除！</text>
              <text x="210" y="422" text-anchor="middle" font-size="15" font-weight="800" fill="#15803d">b 彻底消失，不用管它！</text>
            </g>

            <!-- Leftover Target -->
            <g id="leftover" opacity="${ctx.animate ? 0 : 1}">
              <rect x="405" y="255" width="290" height="190" rx="22" fill="#fff7ed" stroke="#fb923c" stroke-width="3"/>
              <text x="550" y="294" text-anchor="middle" font-size="19" font-weight="900" fill="#c2410c">🎯 只剩下这一小块！</text>
              <rect x="455" y="314" width="190" height="58" rx="14" fill="#ea580c"/>
              <text x="550" y="352" text-anchor="middle" font-size="30" font-weight="900" fill="#fff">4a ＋ 3</text>
              <text x="550" y="408" text-anchor="middle" font-size="17" font-weight="800" fill="#c2410c">只需让 4a + 3 是 7 的倍数！</text>
            </g>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const el = svg.querySelector('#greenBag');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('pop-in'); }
          }, 300);
          ctx.later(() => {
            const el = svg.querySelector('#leftover');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('pop-in'); }
          }, 800);
        }
      },
      {
        pill: '5. 逐个试数与验算',
        stageTitle: '把 a = 1, 2, 3, 4 放进测试机，唯一冠军是 a = 1！',
        stageHint: '拖动右侧滑块改变 b 的值，亲眼看看余数永远相等！',
        badge: '第 5 步 / 共 5 步 · 锁定答案 + 互动验算',
        heading: '逐个一试：只有 a = 1 能让 4a + 3 被 7 整除！',
        talk: '我们把第 1 步圈出来的 4 个候选，逐个放进 <strong>4a + 3</strong> 试试：<br>• <strong>a = 1</strong>：4×1 + 3 = <strong>7</strong> → 7 ÷ 7 = 1（整除！✅）<br>• a = 2：4×2 + 3 = 11（除以 7 余 4 ❌）<br>• a = 3：4×3 + 3 = 15（除以 7 余 1 ❌）<br>• a = 4：4×4 + 3 = 19（除以 7 余 5 ❌）<br>所以唯一答案就是：<span class="hl-green">a = 1</span>！',
        speech: '最后一步，把1、2、3、4四个候选代入4a加3里试一试。当a等于1时，4乘1加3等于7，刚好被7整除！a等于2、3、4时分别是11、15、19，都不能被7整除。所以唯一答案是a等于1！',
        formulas: [
          `当 <span class="hl-green">a = 1</span> 时：4×1 + 3 = 7（7 的倍数 ✓）`,
          `当 a = 2, 3, 4 时：11, 15, 19（均不是 7 的倍数 ✗）`,
          `答：<i>a</i> 的值为 <span class="hl-green">1</span>。`
        ],
        tip: '🏆 <strong>康宜专属大招口诀</strong>：<br>进制先拆成十进制，范围记住比底小；<br>除以几同余就相减，扔掉倍数答案跳！',
        lab: {
          label: '🧪 互动验算：拖动改变 b 的值，当前 b =',
          unit: '',
          min: 1,
          max: 4,
          step: 1,
          defaultValue: 2,
          renderResult(b) {
            const n1 = 25 * 1 + 10 + b;
            const n2 = 8 * b + 7;
            const r1 = n1 % 7;
            const r2 = n2 % 7;
            return `(12${b})₅ = <b>${n1}</b>，${n1} ÷ 7 = ${Math.floor(n1 / 7)} … <b style="color:#16a34a">余 ${r1}</b><br/>(${b}7)₈ = <b>${n2}</b>，${n2} ÷ 7 = ${Math.floor(n2 / 7)} … <b style="color:#16a34a">余 ${r2}</b>（一模一样 ✓）`;
          }
        },
        draw(svg, ctx) {
          const b = ctx.labValue || 2;
          const n1 = 35 + b;
          const n2 = 8 * b + 7;
          const rem = n1 % 7;
          const rows = [
            { a: 1, val: 7, ok: true, desc: '7 ÷ 7 = 1（整除 ✅）' },
            { a: 2, val: 11, ok: false, desc: '11 ÷ 7 = 1 … 4 ❌' },
            { a: 3, val: 15, ok: false, desc: '15 ÷ 7 = 2 … 1 ❌' },
            { a: 4, val: 19, ok: false, desc: '19 ÷ 7 = 2 … 5 ❌' }
          ];
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1e293b">4a + 3 测试机：4 个候选逐个检验！</text>

            ${rows.map((r, i) => `
              <g transform="translate(55, ${66 + i * 64})">
                <rect x="0" y="0" width="650" height="52" rx="14" fill="${r.ok ? '#f0fdf4' : '#f8fafc'}" stroke="${r.ok ? '#22c55e' : '#e2e8f0'}" stroke-width="${r.ok ? 3 : 1.5}"/>
                <rect x="14" y="9" width="84" height="34" rx="9" fill="${r.ok ? '#16a34a' : '#94a3b8'}"/>
                <text x="56" y="32" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">a = ${r.a}</text>
                <text x="230" y="33" text-anchor="middle" font-size="18" font-weight="800" fill="${r.ok ? '#15803d' : '#475569'}">4 × ${r.a} + 3 = ${r.val}</text>
                <text x="500" y="33" text-anchor="middle" font-size="17" font-weight="800" fill="${r.ok ? '#15803d' : '#dc2626'}">${r.desc}</text>
              </g>
            `).join('')}

            <!-- Live verification box -->
            <rect x="55" y="336" width="650" height="122" rx="18" fill="#eff6ff" stroke="#60a5fa" stroke-width="2.5"/>
            <text x="380" y="368" text-anchor="middle" font-size="17" font-weight="800" fill="#1d4ed8">🧪 实时验算（当 a = 1，b = ${b} 时）：</text>
            <text x="210" y="406" text-anchor="middle" font-size="19" font-weight="900" fill="#c2410c">(12${b})₅ = ${n1} → ÷7 余 ${rem}</text>
            <text x="380" y="406" text-anchor="middle" font-size="20" font-weight="900" fill="#16a34a">＝</text>
            <text x="550" y="406" text-anchor="middle" font-size="19" font-weight="900" fill="#1d4ed8">(${b}7)₈ = ${n2} → ÷7 余 ${rem}</text>
            <text x="380" y="440" text-anchor="middle" font-size="14.5" font-weight="700" fill="#15803d">不管 b 取 1、2、3、4 哪一个，两个数除以 7 永远余 ${rem}！唯一答案：a = 1</text>
          `;
        }
      }
    ]
  };

  /* ==================== 第 5 题：半圆与 45° 旋转扇形阴影面积 ==================== */
  const Q5 = {
    id: 'q5-semicircle-sector45',
    num: 5,
    source: '精修几何 · 第19题',
    title: '半圆与 45° 旋转扇形阴影面积',
    category: '圆与扇形',
    icon: '🌓',
    accent: '#2563eb',
    accentBg: '#eff6ff',
    summary: '巧连辅助线 OD，把不规则阴影变成“大扇形 − 1/4圆 − 直角三角形”',
    viewBox: '0 0 760 490',
    altMethod: {
      title: '等面积神奇转化法（大扇形面积 ＝ 整个半圆面积！）',
      desc: '发现一个惊人的秘密：半径 12 cm 的 45° 大扇形，和半径 6 cm 的半圆面积一模一样大！',
      steps: [
        '大扇形 ABC 面积 = 45/360 × π × 12² = <span class="hl-blue">18π</span>（56.52 cm²）。',
        '整个半圆面积 = 1/2 × π × 6² = <span class="hl-blue">18π</span>（56.52 cm²），两者竟然<b>完全相等</b>！',
        '大扇形和半圆都包含中间那块“共同重叠区”，同时减去重叠区后：<b>右上角蓝色阴影 ＝ 左上角半圆里露出来的弓形空白</b>！',
        '左上角弓形面积 = 1/4 圆 OAD（28.26） − 直角三角形 △AOD（18）= <span class="hl-green">10.26 cm²</span>！'
      ]
    },
    quiz: {
      question: '变式挑战：图形和旋转角度（45°）完全不变，只把直径 AB 从 12 cm 改成 <b>8 cm</b>（π 取 3.14），请问涂色阴影部分的面积是多少平方厘米？',
      answer: '4.56',
      unit: 'cm²',
      hint: '半圆半径 r = 4 cm，直接用黄金结论：阴影 = 1/4 圆面积 − 等腰直角三角形面积 = 1/4 × 3.14 × 4² − 1/2 × 4 × 4！',
      explain: '1/4 圆面积 = 1/4 × 3.14 × 16 = 12.56 cm²，三角形面积 = 4 × 4 ÷ 2 = 8 cm²，阴影 = 12.56 - 8 = 4.56 cm²！'
    },
    problemHtml: `19. 如图，以线段 <span class="hl-blue">AB</span> 为直径画一个半圆，已知 <b>AB = 12 cm</b>。以点 <span class="hl-orange">A</span> 为圆心、<b>AB</b> 为半径，将线段 AB 逆时针旋转 <b>45°</b> 至 AC，形成扇形 ABC。求图中涂色阴影部分的面积。（π 取 3.14）`,
    steps: [
      {
        pill: '1. 认清两个圆心',
        stageTitle: '千万别搞混！图里藏着两个不同的圆心和半径',
        stageHint: '半圆圆心在 AB 中点 O（r=6），大扇形圆心在点 A（R=12）',
        badge: '第 1 步 / 共 5 步 · 精准读图防踩坑',
        heading: '一眼分清两个主角：半圆圆心在 O，大扇形圆心在 A！',
        talk: '这道几何题最容易做错的地方，就是把两个圆心搞混！我们先把两个主角标清楚：<br>• <strong>半圆</strong>：直径 AB = 12 cm，所以圆心是中点 <span class="hl-blue">O</span>，半径 <strong>r = 6 cm</strong>。<br>• <strong>大扇形 ABC</strong>：以 <span class="hl-orange">A</span> 为圆心，半径 <strong>R = AB = 12 cm</strong>，圆心角 <strong>45°</strong>。<br>• 要求的<span class="hl-blue">蓝色阴影</span> = 大扇形 ABC 露在半圆外面的那一块！',
        speech: '第一步，先精准读图，分清两个圆心！半圆的圆心在AB中点O，半径是6厘米；大扇形ABC的圆心在点A，半径是12厘米，角度是45度。我们要算的蓝色阴影，就是大扇形露在半圆外面的那一块！',
        formulas: [
          `半圆：圆心 <span class="hl-blue">O</span>，半径 r = 12 ÷ 2 = <span class="hl-blue">6 cm</span>`,
          `大扇形 ABC：圆心 <span class="hl-orange">A</span>，半径 R = <span class="hl-orange">12 cm</span>，角度 45°`
        ],
        tip: '💡 <strong>几何第一铁律</strong>：题目里只要出现不止一条圆弧，第一件事就是用不同颜色标出各自的<strong>圆心和半径</strong>！',
        draw(svg) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">精准还原原图：半圆（圆心 O）＋ 45° 大扇形（圆心 A）</text>
            <!-- Semicircle -->
            <path d="M 220 390 A 144 144 0 0 1 508 390 Z" fill="#ffffff" stroke="#334155" stroke-width="3"/>
            <!-- Exact Shaded Region -->
            <path class="pop-in" d="M 364 246 L 423.65 186.35 A 288 288 0 0 1 508 390 A 144 144 0 0 0 364 246 Z" fill="#93c5fd" stroke="#2563eb" stroke-width="3"/>
            <!-- Radius AC -->
            <line x1="220" y1="390" x2="423.65" y2="186.35" stroke="#1e293b" stroke-width="3"/>
            <!-- Angle 45 arc -->
            <path d="M 272 390 A 52 52 0 0 0 256.8 353.2" fill="none" stroke="#ea580c" stroke-width="2.5"/>
            <text x="282" y="374" font-size="16" font-weight="800" fill="#ea580c">45°</text>
            <!-- Center O -->
            <circle cx="364" cy="390" r="5" fill="#2563eb"/>
            <text x="364" y="418" text-anchor="middle" font-size="17" font-weight="800" fill="#2563eb">O（中点）</text>
            <!-- Points A, B, C -->
            <circle cx="220" cy="390" r="5" fill="#ea580c"/>
            <text x="200" y="400" text-anchor="middle" font-size="20" font-weight="900" fill="#ea580c">A</text>
            <text x="526" y="400" text-anchor="middle" font-size="20" font-weight="900" fill="#1e293b">B</text>
            <text x="436" y="176" text-anchor="middle" font-size="20" font-weight="900" fill="#1e293b">C</text>
            <!-- Dimension -->
            <text x="364" y="454" text-anchor="middle" font-size="18" font-weight="800" fill="#2563eb">AB = 12 cm（OA = OB = 6 cm）</text>
          `;
        }
      },
      {
        pill: '2. 连辅助线 OD',
        stageTitle: '神来之笔：连接圆心 O 和交点 D，奇迹立刻出现！',
        stageHint: '因为 OA = OD = 6 cm，所以 △AOD 是等腰直角三角形！',
        badge: '第 2 步 / 共 5 步 · 关键辅助线',
        heading: '连上半径 OD，交点 D 刚好在圆心 O 的正上方！',
        talk: '阴影的边界不规则，怎么办？找 AC 和半圆的交点，叫它 <strong>D</strong>，把圆心 <strong>O</strong> 和 <strong>D</strong> 连起来！<br>仔细看三角形 <strong>△AOD</strong>：<br>• OA 和 OD 都是半圆的半径（都是 6 cm），所以它是<strong>等腰三角形</strong>！<br>• 既然 ∠OAD = 45°，另一个底角 ∠ODA 也一定是 <strong>45°</strong>！<br>• 剩下的顶角 ∠AOD = 180° - 45° - 45° = <span class="hl-orange">90°（直角！）</span>',
        speech: '第二步，画一条神来之笔辅助线！把半圆圆心O和交点D连起来。因为OA和OD都是6厘米半径，所以三角形AOD是等腰三角形，两个底角都是45度，顶角AOD正好是90度直角！',
        formulas: [
          `OA = OD = 6 cm  ⇒  ∠ODA = ∠OAD = 45°`,
          `∠AOD = 180° - 45° - 45° = <span class="hl-orange">90°</span>（OD ⊥ AB！）`
        ],
        tip: '💡 <strong>圆题万能口诀</strong>：看到圆弧上有交点 D，二话不说<strong>“连圆心和交点”</strong>，90% 的难题一连就通！',
        draw(svg, ctx) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">连接 O 和交点 D：因为 OA = OD，推出 ∠AOD = 90°！</text>
            <path d="M 220 390 A 144 144 0 0 1 508 390 Z" fill="#ffffff" stroke="#334155" stroke-width="3"/>
            <path d="M 364 246 L 423.65 186.35 A 288 288 0 0 1 508 390 A 144 144 0 0 0 364 246 Z" fill="#93c5fd" fill-opacity="0.55" stroke="#2563eb" stroke-width="2.5"/>
            <line x1="220" y1="390" x2="423.65" y2="186.35" stroke="#1e293b" stroke-width="3"/>
            <!-- Highlight Triangle AOD -->
            <path id="triAOD" d="M 220 390 L 364 390 L 364 246 Z" fill="#fed7aa" fill-opacity="0.55" opacity="${ctx.animate ? 0 : 1}"/>
            <!-- Auxiliary Line OD -->
            <line id="lineOD" x1="364" y1="390" x2="364" y2="246" stroke="#ea580c" stroke-width="4" stroke-dasharray="7 5"/>
            <!-- Right angle mark -->
            <polyline points="348,390 348,374 364,374" fill="none" stroke="#ea580c" stroke-width="2.5"/>
            <text x="330" y="366" font-size="15" font-weight="900" fill="#c2410c">90°</text>
            <text x="275" y="375" font-size="15" font-weight="800" fill="#c2410c">45°</text>
            <text x="342" y="294" font-size="15" font-weight="800" fill="#c2410c">45°</text>
            <text x="378" y="325" font-size="16" font-weight="800" fill="#ea580c">r = 6</text>
            <text x="292" y="414" text-anchor="middle" font-size="16" font-weight="800" fill="#ea580c">r = 6</text>
            <!-- Labels -->
            <circle cx="364" cy="246" r="6" fill="#ea580c"/>
            <text x="352" y="232" text-anchor="middle" font-size="20" font-weight="900" fill="#ea580c">D</text>
            <circle cx="364" cy="390" r="5" fill="#2563eb"/>
            <text x="364" y="418" text-anchor="middle" font-size="18" font-weight="900" fill="#2563eb">O</text>
            <text x="200" y="400" text-anchor="middle" font-size="20" font-weight="900" fill="#1e293b">A</text>
            <text x="526" y="400" text-anchor="middle" font-size="20" font-weight="900" fill="#1e293b">B</text>
            <text x="436" y="176" text-anchor="middle" font-size="20" font-weight="900" fill="#1e293b">C</text>
          `;
          if (!ctx.animate) return;
          ctx.later(() => {
            const el = svg.querySelector('#triAOD');
            if (el) { el.setAttribute('opacity', '1'); el.classList.add('fade-in'); }
          }, 350);
        }
      },
      {
        pill: '3. 拆解空白重叠区',
        stageTitle: '空白重叠区被 OD 一刀切成两块超好算的规则图形！',
        stageHint: '左边是直角三角形 △AOD，右边是四分之一圆 ODB',
        badge: '第 3 步 / 共 5 步 · 拆分重叠空白',
        heading: '大扇形里的空白部分 ＝ 橙色三角形 ＋ 绿色 1/4 圆！',
        talk: '你看！大扇形 ABC 里面，除了我们要的蓝色阴影，剩下的空白部分被 OD 一刀切成了两块最简单的图形：<br>• <strong>左块（橙色）</strong>：直角三角形 △AOD，底 6 cm、高 6 cm ⇒ <strong>6 × 6 ÷ 2 = 18 cm²</strong><br>• <strong>右块（绿色）</strong>：圆心角 90° 的 1/4 圆 ODB，半径 6 cm ⇒ <strong>1/4 × 3.14 × 6² = 28.26 cm²</strong>',
        speech: '第三步，把大扇形里的空白部分拆成两块算。左边橙色直角三角形AOD，面积是6乘6除以2等于18平方厘米；右边绿色四分之一圆ODB，面积是四分之一乘3.14乘6的平方等于28.26平方厘米。',
        formulas: [
          `<span class="hl-orange">△AOD 面积</span> = 6 × 6 ÷ 2 = <span class="hl-orange">18 cm²</span>`,
          `<span class="hl-green">1/4 圆 ODB 面积</span> = 1/4 × 3.14 × 6² = <span class="hl-green">28.26 cm²</span>`,
          `空白重叠总面积 = 18 + 28.26 = 46.26 cm²`
        ],
        tip: '🎯 <strong>太爽了</strong>：原本歪歪扭扭的空白区域，画一条 OD 后全部变成了小学五年级就会算的三角形和 1/4 圆！',
        draw(svg) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">大扇形 ABC ＝ 橙色三角形 ＋ 绿色 1/4 圆 ＋ 蓝色阴影</text>
            <path d="M 220 390 A 144 144 0 0 1 508 390 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 4"/>
            <!-- Orange Triangle AOD -->
            <path class="pop-in" d="M 220 390 L 364 390 L 364 246 Z" fill="#fb923c" fill-opacity="0.72" stroke="#c2410c" stroke-width="2.5"/>
            <text x="316" y="356" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">18 cm²</text>
            <!-- Green Quarter Circle ODB -->
            <path class="pop-in" d="M 364 390 L 364 246 A 144 144 0 0 1 508 390 Z" fill="#4ade80" fill-opacity="0.65" stroke="#15803d" stroke-width="2.5"/>
            <text x="424" y="346" text-anchor="middle" font-size="18" font-weight="900" fill="#14532d">28.26 cm²</text>
            <!-- Blue Shaded -->
            <path d="M 364 246 L 423.65 186.35 A 288 288 0 0 1 508 390 A 144 144 0 0 0 364 246 Z" fill="#3b82f6" fill-opacity="0.78" stroke="#1d4ed8" stroke-width="3"/>
            <text x="424" y="246" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">阴影 = ?</text>
            <!-- Labels -->
            <text x="200" y="400" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">A</text>
            <text x="364" y="418" text-anchor="middle" font-size="18" font-weight="900" fill="#1e293b">O</text>
            <text x="526" y="400" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">B</text>
            <text x="352" y="232" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">D</text>
            <text x="436" y="176" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">C</text>
          `;
        }
      },
      {
        pill: '4. 大扇形一减出答案',
        stageTitle: '算出大扇形 ABC = 56.52 cm²，减去两块空白立刻出答案！',
        stageHint: '45° 刚好是整圆 360° 的 1/8',
        badge: '第 4 步 / 共 5 步 · 最终作差求阴影',
        heading: '56.52 − 28.26 − 18 ＝ 10.26 cm²！',
        talk: '最后算出大扇形 ABC 的总面积：<br>圆心角 45° 正好是 360° 的 <strong>1/8</strong>，半径 R = 12 cm：<br><strong>大扇形面积 = 1/8 × 3.14 × 12² = 1/8 × 3.14 × 144 = 18 × 3.14 = 56.52 cm²</strong>。<br>减掉里面的两块空白：<strong>56.52 − 46.26 = <span class="hl-green">10.26 cm²</span></strong>！',
        speech: '第四步，算出大扇形ABC的面积。45度是360度的八分之一，八分之一乘3.14乘12的平方等于56.52平方厘米。再用56.52减去空白重叠区的46.26，最后得出涂色阴影面积等于10.26平方厘米！',
        formulas: [
          `大扇形 ABC = 45/360 × 3.14 × 12² = 1/8 × 3.14 × 144 = <span class="hl-blue">56.52 cm²</span>`,
          `<span class="hl-green">阴影面积</span> = 56.52 - 18 - 28.26 = <span class="hl-green">10.26 cm²</span>`
        ],
        tip: '✅ <strong>巧算发现</strong>：56.52 减去 28.26 刚好还剩 28.26，再减 18 立刻心算出 <strong>10.26 cm²</strong>！',
        draw(svg) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="46" text-anchor="middle" font-size="21" font-weight="900" fill="#15803d">🎉 最终结果：涂色阴影面积 ＝ 10.26 cm²</text>
            <!-- Visual Equation -->
            <g transform="translate(55, 84)">
              <rect x="0" y="0" width="195" height="170" rx="18" fill="#eff6ff" stroke="#3b82f6" stroke-width="2.5"/>
              <text x="97" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#1d4ed8">45° 大扇形 ABC</text>
              <text x="97" y="96" text-anchor="middle" font-size="30" font-weight="900" fill="#2563eb">56.52</text>
              <text x="97" y="136" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">1/8 × 3.14 × 12²</text>

              <text x="220" y="96" text-anchor="middle" font-size="32" font-weight="900" fill="#64748b">－</text>

              <rect x="245" y="0" width="180" height="170" rx="18" fill="#f0fdf4" stroke="#22c55e" stroke-width="2.5"/>
              <text x="335" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#15803d">1/4 圆 ODB</text>
              <text x="335" y="96" text-anchor="middle" font-size="30" font-weight="900" fill="#16a34a">28.26</text>
              <text x="335" y="136" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">1/4 × 3.14 × 6²</text>

              <text x="450" y="96" text-anchor="middle" font-size="32" font-weight="900" fill="#64748b">－</text>

              <rect x="475" y="0" width="175" height="170" rx="18" fill="#fff7ed" stroke="#fb923c" stroke-width="2.5"/>
              <text x="562" y="34" text-anchor="middle" font-size="16" font-weight="800" fill="#c2410c">直角 △AOD</text>
              <text x="562" y="96" text-anchor="middle" font-size="30" font-weight="900" fill="#ea580c">18</text>
              <text x="562" y="136" text-anchor="middle" font-size="14" font-weight="700" fill="#475569">6 × 6 ÷ 2</text>
            </g>

            <!-- Final Answer Banner -->
            <rect x="130" y="300" width="500" height="115" rx="22" fill="#f0fdf4" stroke="#22c55e" stroke-width="3"/>
            <text x="380" y="350" text-anchor="middle" font-size="22" font-weight="800" fill="#166534">56.52 － 28.26 － 18</text>
            <text x="380" y="395" text-anchor="middle" font-size="32" font-weight="900" fill="#15803d">＝ 10.26 cm² ✓</text>
          `;
        }
      },
      {
        pill: '5. 等面积大招总结',
        stageTitle: '压轴秒杀大招：原来阴影和左上角空白弓形一模一样大！',
        stageHint: '记住这个经典模型，以后 5 秒出答案',
        badge: '第 5 步 / 共 5 步 · 举一反三大招',
        heading: '记住这个经典母题，换任何边长都能 5 秒秒杀！',
        talk: '点开下方<strong>「🔀 第二种思路」</strong>看看更绝的秒杀法：大扇形 ABC（56.52）和整个半圆（56.52）面积竟然<strong>完全相等</strong>！<br>所以把公共重叠区去掉后，右上角的蓝色阴影刚好等于左上角的那个小弓形（1/4 圆 − 等腰直角三角形）！<br><strong>万能公式</strong>：以后看到“半圆 + 45° 旋转扇形”，阴影面积永远等于 <strong>0.285 × r²</strong>（6² × 0.285 = 36 × 0.285 = <strong>10.26</strong>）！',
        speech: '最后一步总结秒杀大招！大扇形和整个半圆面积完全相等，所以右上角阴影正好等于左上角弓形面积，永远等于0.285乘以半圆半径的平方。记住这个经典模型，再做一下下面的变式小测巩固吧！',
        formulas: [
          `万能模型：阴影面积 = 1/4 × π × r² - 1/2 × r² = <span class="hl-green">0.285 × r²</span>`,
          `代入 r = 6：0.285 × 36 = <span class="hl-green">10.26 cm² ✓</span>`
        ],
        tip: '🏆 <strong>康宜专属几何口诀</strong>：圆弧相交连圆心，45° 遇半径必出等腰直角；扇形半圆一样大，阴影秒变小弓形！',
        draw(svg) {
          svg.innerHTML = `
            <rect x="0" y="0" width="760" height="490" rx="16" fill="#fafcff"/>
            <text x="380" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1e293b">等面积转化可视化：两块彩色弓形面积 100% 相等！</text>
            <path d="M 220 390 A 144 144 0 0 1 508 390 Z" fill="#f8fafc" stroke="#334155" stroke-width="3"/>
            <!-- Left top lune (equal area!) -->
            <path class="pop-in" d="M 220 390 A 144 144 0 0 1 364 246 L 220 390 Z" fill="#86efac" stroke="#16a34a" stroke-width="3"/>
            <text x="268" y="302" text-anchor="middle" font-size="16" font-weight="900" fill="#14532d">10.26 cm²</text>
            <!-- Right top shaded -->
            <path class="pop-in" d="M 364 246 L 423.65 186.35 A 288 288 0 0 1 508 390 A 144 144 0 0 0 364 246 Z" fill="#93c5fd" stroke="#2563eb" stroke-width="3"/>
            <text x="424" y="246" text-anchor="middle" font-size="16" font-weight="900" fill="#1e3a8a">10.26 cm²</text>
            <!-- Equal arrow -->
            <path d="M 285 270 Q 345 190 400 220" fill="none" stroke="#ea580c" stroke-width="3" stroke-dasharray="6 4"/>
            <rect x="295" y="176" width="106" height="32" rx="16" fill="#fff7ed" stroke="#fb923c" stroke-width="2"/>
            <text x="348" y="198" text-anchor="middle" font-size="14.5" font-weight="900" fill="#c2410c">面积相等！</text>
            <line x1="220" y1="390" x2="423.65" y2="186.35" stroke="#1e293b" stroke-width="2.5"/>
            <text x="200" y="400" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">A</text>
            <text x="526" y="400" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">B</text>
            <text x="352" y="232" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">D</text>
            <text x="436" y="176" text-anchor="middle" font-size="19" font-weight="900" fill="#1e293b">C</text>
            <text x="380" y="450" text-anchor="middle" font-size="17" font-weight="800" fill="#15803d">大扇形(18π) ＝ 整个半圆(18π)  ⇒  同时减去中间空白，左右两块相等！</text>
          `;
        }
      }
    ]
  };

  window.MATH_PROBLEMS = [Q1, Q2, Q3, Q4, Q5];
})();
