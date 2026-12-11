(() => {
  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700&display=swap');
    :root {
      --bg: #F7F8FA;
      --surface: #FFFFFF;
      --border: #E5E7EB;
      --text: #111827;
      --muted: #6B7280;
      --primary: #1A73E8;
      --primary-hover: #1557B0;
      --ok: #15803D;
      --ok-bg: #DCFCE7;
      --ok-bd: #86EFAC;
      --err: #B91C1C;
      --err-bg: #FEE2E2;
      --err-bd: #FCA5A5;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: var(--bg);
      color: var(--text);
      font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .sc-card {
      width: 100%;
      max-width: 560px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 24px;
    }
    .sc-top {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 24px;
    }
    .sc-bar {
      flex: 1;
      height: 6px;
      background: #E5E7EB;
      border-radius: 999px;
      overflow: hidden;
    }
    .sc-fill {
      height: 100%;
      background: var(--primary);
      border-radius: 999px;
      transition: width .25s ease;
    }
    .sc-count {
      font-size: 13px;
      font-weight: 700;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }
    .sc-prompt {
      font-size: 20px;
      font-weight: 700;
      line-height: 1.45;
      margin: 0 0 20px;
      color: var(--text);
    }
    .sc-answer {
      min-height: 68px;
      padding: 12px;
      border: 1.5px solid var(--border);
      border-radius: 14px;
      background: var(--bg);
      display: flex;
      flex-wrap: wrap;
      align-content: flex-start;
      gap: 8px;
      margin-bottom: 20px;
      transition: border-color .15s, background .15s;
    }
    .sc-answer.ok { background: var(--ok-bg); border-color: var(--ok-bd); }
    .sc-answer.err { background: var(--err-bg); border-color: var(--err-bd); }
    .sc-bank {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 24px;
    }
    .sc-slot {
      position: relative;
      display: inline-flex;
    }
    .sc-pill {
      appearance: none;
      font: inherit;
      font-size: 15px;
      font-weight: 600;
      padding: 9px 14px;
      border-radius: 12px;
      border: 1.5px solid var(--border);
      background: var(--surface);
      color: var(--text);
      cursor: pointer;
      user-select: none;
      transition: border-color .12s, background .12s, transform .08s;
    }
    .sc-pill:hover:not(:disabled) {
      border-color: var(--primary);
      color: var(--primary);
    }
    .sc-pill:active:not(:disabled) { transform: scale(.97); }
    .sc-pill:disabled { cursor: default; }
    .sc-pill.used {
      border-style: dashed;
      border-color: #D1D5DB;
      background: transparent;
      color: transparent;
      pointer-events: none;
    }
    .sc-fb {
      display: none;
      padding: 12px 14px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 16px;
      line-height: 1.5;
    }
    .sc-fb.show { display: block; }
    .sc-fb.ok { background: var(--ok-bg); color: var(--ok); border: 1px solid var(--ok-bd); }
    .sc-fb.err { background: var(--err-bg); color: var(--err); border: 1px solid var(--err-bd); }
    .sc-fb small { display: block; font-weight: 500; margin-top: 2px; color: var(--text); }
    .sc-actions {
      display: flex;
      gap: 10px;
    }
    .sc-btn {
      flex: 1;
      appearance: none;
      font: inherit;
      font-size: 15px;
      font-weight: 700;
      padding: 12px 18px;
      border-radius: 12px;
      border: 1.5px solid transparent;
      cursor: pointer;
      transition: background .15s, border-color .15s, opacity .15s;
    }
    .sc-btn-primary {
      background: var(--primary);
      color: #FFFFFF;
    }
    .sc-btn-primary:hover:not(:disabled) { background: var(--primary-hover); }
    .sc-btn-primary:disabled { opacity: .45; cursor: not-allowed; }
    .sc-btn-ghost {
      flex: 0 0 auto;
      background: var(--surface);
      color: var(--muted);
      border-color: var(--border);
    }
    .sc-btn-ghost:hover:not(:disabled) { color: var(--text); border-color: #9CA3AF; }
    .sc-btn-ghost:disabled { opacity: .4; cursor: not-allowed; }
    .sc-score {
      font-size: 22px;
      font-weight: 700;
      margin: 0 0 16px;
    }
    .sc-list {
      list-style: none;
      padding: 0;
      margin: 0 0 20px;
      max-height: 340px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .sc-item {
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--bg);
      font-size: 14px;
      line-height: 1.45;
    }
    .sc-item-head {
      display: flex;
      gap: 8px;
      font-weight: 700;
    }
    .sc-mark.ok { color: var(--ok); }
    .sc-mark.err { color: var(--err); }
    .sc-sub {
      margin-top: 4px;
      padding-left: 20px;
      color: var(--muted);
      font-size: 13px;
    }
    .sc-sub b { color: var(--text); }
  `;

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const norm = (s) =>
    String(s).trim().replace(/\s+/g, ' ').replace(/\s+([.,?!;:])/g, '$1').toLowerCase();

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  let keyHandler = null;

  function copyText(text, btn) {
    const done = () => {
      const prev = btn.textContent;
      btn.textContent = 'Đã chép';
      setTimeout(() => (btn.textContent = prev), 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (_) {}
    ta.remove();
    cb();
  }

  function normalizeItems(raw) {
    return raw.map((item) => {
      if (Array.isArray(item)) {
        return {
          prompt: String(item[0] ?? '').trim(),
          answer: String(item[1] ?? '').trim(),
          distractors: Array.isArray(item[2]) ? item[2].map(String) : []
        };
      }
      return {
        prompt: String(item.prompt ?? '').trim(),
        answer: String(item.answer ?? '').trim(),
        distractors: Array.isArray(item.distractors) ? item.distractors.map(String) : []
      };
    }).filter((x) => x.prompt && x.answer);
  }

  function mount(rawItems) {
    const baseItems = normalizeItems(rawItems);
    if (!baseItems.length) return;

    if (!document.getElementById('sc-style')) {
      const st = document.createElement('style');
      st.id = 'sc-style';
      st.textContent = CSS;
      document.head.appendChild(st);
    }

    let root = document.getElementById('sc-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'sc-root';
      root.className = 'sc-card';
      document.body.innerHTML = '';
      document.body.appendChild(root);
    }

    let queue = [];
    let idx = 0;
    let tokens = [];
    let picked = [];
    let checked = false;
    let results = [];

    const setupQuestion = () => {
      const q = queue[idx];
      const words = q.answer.split(/\s+/).filter(Boolean);
      const all = words.concat(q.distractors.map((d) => d.trim()).filter(Boolean));
      tokens = shuffle(all).map((text, id) => ({ id, text }));
      picked = [];
      checked = false;
      renderQuestion();
    };

    const startSession = () => {
      queue = shuffle(baseItems);
      idx = 0;
      results = [];
      setupQuestion();
    };

    const renderQuestion = () => {
      const q = queue[idx];
      const pct = Math.round(((idx + (checked ? 1 : 0)) / queue.length) * 100);
      const usedSet = new Set(picked);
      const lastResult = checked ? results[results.length - 1] : null;
      const statusCls = checked ? (lastResult.ok ? 'ok' : 'err') : '';

      root.innerHTML = `
        <div class="sc-top">
          <div class="sc-bar"><div class="sc-fill" style="width:${pct}%"></div></div>
          <div class="sc-count">${idx + 1} / ${queue.length}</div>
        </div>
        <p class="sc-prompt">${esc(q.prompt)}</p>
        <div class="sc-answer ${statusCls}">
          ${picked.map((id) => {
            const t = tokens.find((x) => x.id === id);
            return `<button type="button" class="sc-pill" data-pick="${id}" ${checked ? 'disabled' : ''}>${esc(t.text)}</button>`;
          }).join('')}
        </div>
        <div class="sc-bank">
          ${tokens.map((t) => `
            <span class="sc-slot">
              <button type="button" class="sc-pill ${usedSet.has(t.id) ? 'used' : ''}" data-bank="${t.id}" ${checked || usedSet.has(t.id) ? 'disabled' : ''}>${esc(t.text)}</button>
            </span>
          `).join('')}
        </div>
        <div class="sc-fb ${checked ? 'show ' + statusCls : ''}">
          ${checked ? (lastResult.ok ? 'Chính xác' : `Chưa đúng<small>${esc(q.answer)}</small>`) : ''}
        </div>
        <div class="sc-actions">
          <button type="button" class="sc-btn sc-btn-ghost" data-clear ${checked || !picked.length ? 'disabled' : ''}>Xóa</button>
          <button type="button" class="sc-btn sc-btn-primary" data-submit ${!checked && !picked.length ? 'disabled' : ''}>${checked ? (idx + 1 < queue.length ? 'Tiếp theo' : 'Xem kết quả') : 'Kiểm tra'}</button>
        </div>
      `;

      root.querySelectorAll('[data-bank]').forEach((b) => {
        b.onclick = () => {
          if (checked) return;
          const id = Number(b.dataset.bank);
          if (!picked.includes(id)) {
            picked.push(id);
            renderQuestion();
          }
        };
      });

      root.querySelectorAll('[data-pick]').forEach((b) => {
        b.onclick = () => {
          if (checked) return;
          const id = Number(b.dataset.pick);
          picked = picked.filter((x) => x !== id);
          renderQuestion();
        };
      });

      const clearBtn = root.querySelector('[data-clear]');
      if (clearBtn) {
        clearBtn.onclick = () => {
          if (checked || !picked.length) return;
          picked = [];
          renderQuestion();
        };
      }

      const submitBtn = root.querySelector('[data-submit]');
      if (submitBtn) submitBtn.onclick = handleSubmit;
    };

    const handleSubmit = () => {
      if (!checked) {
        if (!picked.length) return;
        const q = queue[idx];
        const userAns = picked.map((id) => tokens.find((x) => x.id === id).text).join(' ');
        const ok = norm(userAns) === norm(q.answer);
        results.push({ prompt: q.prompt, answer: q.answer, user: userAns, ok });
        checked = true;
        renderQuestion();
      } else {
        idx++;
        if (idx < queue.length) setupQuestion();
        else renderReport();
      }
    };

    const renderReport = () => {
      const okCount = results.filter((r) => r.ok).length;
      const pct = Math.round((okCount / results.length) * 100);
      const header = `Kết quả: ${okCount}/${results.length} (${pct}%)`;
      const reportText = [
        header,
        ...results.map((r) =>
          r.ok
            ? `✓ ${r.prompt} → ${r.answer}`
            : `✗ ${r.prompt} → ${r.user} (Đáp án: ${r.answer})`
        )
      ].join('\n');

      root.innerHTML = `
        <h2 class="sc-score">${esc(header)}</h2>
        <ul class="sc-list">
          ${results.map((r) => `
            <li class="sc-item">
              <div class="sc-item-head">
                <span class="sc-mark ${r.ok ? 'ok' : 'err'}">${r.ok ? '✓' : '✗'}</span>
                <span>${esc(r.prompt)}</span>
              </div>
              <div class="sc-sub">
                ${r.ok ? `<b>${esc(r.answer)}</b>` : `Bạn chọn: ${esc(r.user)}<br>Đáp án: <b>${esc(r.answer)}</b>`}
              </div>
            </li>
          `).join('')}
        </ul>
        <div class="sc-actions">
          <button type="button" class="sc-btn sc-btn-ghost" data-copy>Sao chép</button>
          <button type="button" class="sc-btn sc-btn-primary" data-retry>Làm lại</button>
        </div>
      `;

      root.querySelector('[data-copy]').onclick = (e) => copyText(reportText, e.currentTarget);
      root.querySelector('[data-retry]').onclick = startSession;
    };

    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = (e) => {
      if (idx >= queue.length) return;
      if (e.key === 'Backspace' && !checked && picked.length) {
        e.preventDefault();
        picked.pop();
        renderQuestion();
      } else if (e.key === 'Enter') {
        if (checked || picked.length) {
          e.preventDefault();
          handleSubmit();
        }
      }
    };
    document.addEventListener('keydown', keyHandler);

    startSession();
  }

  window.ScrambleApp = {
    start(items) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => mount(items), { once: true });
      } else {
        mount(items);
      }
    }
  };
})();
