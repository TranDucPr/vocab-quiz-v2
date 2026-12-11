/**
 * VocabQuiz — Thư viện trả bài từ vựng độc lập (Phong cách Gemini Neural Expressive)
 *
 * Cách dùng sau khi đưa file này lên GitHub / jsDelivr:
 *   <script src="https://cdn.jsdelivr.net/gh/USER/REPO/vocab-quiz.js"></script>
 *   <script>
 *     VocabQuiz.start([
 *       ["apple", "quả táo"],
 *       ["book", "quyển sách"]
 *     ], { title: "Bài 1: Cơ bản" });
 *   </script>
 */
(function (global) {
  "use strict";

  const STYLE_ID = "vq-neural-style";

  /**
   * Tự động thêm thẻ viewport nếu trang gọi thư viện chưa khai báo
   */
  function ensureViewport() {
    if (!document.querySelector('meta[name="viewport"]')) {
      const meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width, initial-scale=1.0";
      document.head.appendChild(meta);
    }
  }

  /**
   * Chèn CSS phong cách Gemini Neural Expressive (chỉ chèn 1 lần)
   */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    // Tải font Inter nhẹ nhàng
    if (!document.querySelector('link[href*="fonts.googleapis.com/css2?family=Inter"]')) {
      const font = document.createElement("link");
      font.rel = "stylesheet";
      font.href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";
      document.head.appendChild(font);
    }

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      :root {
        --vq-bg: #f6f8fc;
        --vq-surface: #ffffff;
        --vq-surface-alt: #f0f4f9;
        --vq-text: #1f1f1f;
        --vq-muted: #5f6368;
        --vq-border: #e3e8f0;
        --vq-accent: #1a73e8;
        --vq-gradient: linear-gradient(135deg, #4285f4 0%, #9b72cb 52%, #d96570 100%);
        --vq-ok-bg: #e6f4ea;
        --vq-ok-text: #137333;
        --vq-err-bg: #fce8e6;
        --vq-err-text: #c5221f;
        --vq-shadow: 0 10px 32px rgba(26, 115, 232, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04);
      }

      @media (prefers-color-scheme: dark) {
        :root {
          --vq-bg: #0e1015;
          --vq-surface: #171a21;
          --vq-surface-alt: #222631;
          --vq-text: #e8eaed;
          --vq-muted: #9aa0a6;
          --vq-border: #2c313f;
          --vq-accent: #8ab4f8;
          --vq-ok-bg: rgba(52, 168, 83, 0.16);
          --vq-ok-text: #81c995;
          --vq-err-bg: rgba(234, 67, 53, 0.16);
          --vq-err-text: #f28b82;
          --vq-shadow: 0 14px 38px rgba(0, 0, 0, 0.45);
        }
      }

      .vq-root {
        font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: var(--vq-bg);
        color: var(--vq-text);
        min-height: 100vh;
        margin: 0;
        padding: 20px 14px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .vq-card {
        width: 100%;
        max-width: 480px;
        background: var(--vq-surface);
        border: 1px solid var(--vq-border);
        border-radius: 26px;
        padding: 26px 24px 24px;
        box-shadow: var(--vq-shadow);
        box-sizing: border-box;
        position: relative;
        overflow: hidden;
        animation: vq-fade-in 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .vq-card::before {
        content: "";
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: var(--vq-gradient);
      }

      .vq-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }

      .vq-title {
        font-size: 13px;
        font-weight: 600;
        color: var(--vq-muted);
        letter-spacing: 0.02em;
      }

      .vq-badge {
        font-size: 12px;
        font-weight: 600;
        padding: 4px 10px;
        border-radius: 999px;
        background: var(--vq-surface-alt);
        color: var(--vq-muted);
      }

      .vq-progress {
        width: 100%;
        height: 5px;
        background: var(--vq-surface-alt);
        border-radius: 999px;
        overflow: hidden;
        margin-bottom: 24px;
      }

      .vq-progress-bar {
        height: 100%;
        background: var(--vq-gradient);
        border-radius: 999px;
        transition: width 0.35s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .vq-prompt-wrap {
        text-align: center;
        padding: 10px 6px 22px;
      }

      .vq-hint {
        display: inline-block;
        font-size: 12px;
        font-weight: 500;
        color: var(--vq-muted);
        margin-bottom: 8px;
      }

      .vq-prompt {
        font-size: clamp(24px, 6vw, 30px);
        font-weight: 700;
        line-height: 1.3;
        margin: 0;
        letter-spacing: -0.02em;
        word-break: break-word;
      }

      .vq-input-wrap {
        position: relative;
        margin-bottom: 16px;
      }

      .vq-input {
        width: 100%;
        box-sizing: border-box;
        font: inherit;
        font-size: 16px;
        padding: 14px 42px 14px 16px;
        border-radius: 16px;
        border: 1.5px solid var(--vq-border);
        background: var(--vq-surface-alt);
        color: var(--vq-text);
        outline: none;
        transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
      }

      .vq-input:focus {
        border-color: var(--vq-accent);
        background: var(--vq-surface);
        box-shadow: 0 0 0 4px rgba(66, 133, 244, 0.14);
      }

      .vq-clear {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        width: 28px;
        height: 28px;
        border: none;
        border-radius: 50%;
        background: transparent;
        color: var(--vq-muted);
        font-size: 18px;
        line-height: 1;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
      }

      .vq-clear:hover {
        background: var(--vq-border);
        color: var(--vq-text);
      }

      .vq-actions {
        display: flex;
        gap: 10px;
      }

      .vq-btn {
        font: inherit;
        font-size: 15px;
        font-weight: 600;
        padding: 13px 18px;
        border-radius: 16px;
        border: none;
        cursor: pointer;
        transition: transform 0.15s, opacity 0.2s, background 0.2s;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }

      .vq-btn:active {
        transform: scale(0.98);
      }

      .vq-btn-primary {
        flex: 1;
        color: #ffffff;
        background: var(--vq-gradient);
      }

      .vq-btn-primary:hover {
        opacity: 0.92;
      }

      .vq-btn-secondary {
        background: var(--vq-surface-alt);
        color: var(--vq-text);
        border: 1px solid var(--vq-border);
      }

      .vq-btn-secondary:hover {
        background: var(--vq-border);
      }

      .vq-score-box {
        text-align: center;
        padding: 6px 0 18px;
      }

      .vq-score-num {
        font-size: 38px;
        font-weight: 700;
        letter-spacing: -0.03em;
        background: var(--vq-gradient);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 0;
      }

      .vq-score-sub {
        font-size: 13px;
        color: var(--vq-muted);
        margin-top: 4px;
      }

      .vq-table-wrap {
        max-height: 320px;
        overflow-y: auto;
        border: 1px solid var(--vq-border);
        border-radius: 16px;
        margin-bottom: 18px;
      }

      .vq-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 14px;
        text-align: left;
      }

      .vq-table th {
        position: sticky;
        top: 0;
        background: var(--vq-surface-alt);
        color: var(--vq-muted);
        font-size: 12px;
        font-weight: 600;
        padding: 10px 12px;
        border-bottom: 1px solid var(--vq-border);
      }

      .vq-table td {
        padding: 10px 12px;
        border-bottom: 1px solid var(--vq-border);
        vertical-align: middle;
        word-break: break-word;
      }

      .vq-table tr:last-child td {
        border-bottom: none;
      }

      .vq-pill {
        display: inline-block;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }

      .vq-ok {
        background: var(--vq-ok-bg);
        color: var(--vq-ok-text);
      }

      .vq-err {
        background: var(--vq-err-bg);
        color: var(--vq-err-text);
      }

      .vq-notice {
        padding: 14px;
        border-radius: 14px;
        background: var(--vq-err-bg);
        color: var(--vq-err-text);
        font-size: 14px;
        text-align: center;
      }

      @keyframes vq-fade-in {
        from { opacity: 0; transform: translateY(8px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Tránh lỗi HTML injection khi hiển thị từ vựng hoặc câu trả lời người dùng
   */
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[ch]);
  }

  /**
   * Sao chép văn bản bằng execCommand để hoạt động ổn định cả trong iframe
   */
  function copyText(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  /**
   * Khởi chạy bài kiểm tra từ vựng
   * @param {Array<[string, string]>} vocabList - Mảng các cặp [từ, nghĩa]
   * @param {Object} [options] - Tùy chọn { title, target }
   */
  function start(vocabList, options = {}) {
    ensureViewport();
    injectStyles();

    const title = options.title || "Trả bài từ vựng";

    // Xác định vùng chứa (mặc định tạo full-screen trong body)
    let mount = options.target
      ? (typeof options.target === "string" ? document.querySelector(options.target) : options.target)
      : null;

    if (!mount) {
      document.body.style.margin = "0";
      mount = document.getElementById("vq-app-root");
      if (!mount) {
        mount = document.createElement("div");
        mount.id = "vq-app-root";
        document.body.appendChild(mount);
      }
    }
    mount.className = "vq-root";

    // Kiểm tra dữ liệu đầu vào
    if (!Array.isArray(vocabList) || vocabList.length === 0) {
      mount.innerHTML = `<div class="vq-card"><div class="vq-notice">Danh sách từ vựng trống hoặc không hợp lệ.</div></div>`;
      return;
    }

    const validList = vocabList.filter((item) => Array.isArray(item) && item.length >= 2);
    if (validList.length === 0) {
      mount.innerHTML = `<div class="vq-card"><div class="vq-notice">Mỗi mục cần có định dạng ["từ", "nghĩa"].</div></div>`;
      return;
    }

    let queue = [];
    let index = 0;
    let results = [];
    let reportText = "";

    // Trộn danh sách và chọn ngẫu nhiên hỏi Từ hoặc hỏi Nghĩa
    function resetQuiz() {
      queue = validList
        .map(([word, meaning]) =>
          Math.random() < 0.5
            ? { prompt: String(word), answer: String(meaning), hint: "Nhập nghĩa tương ứng" }
            : { prompt: String(meaning), answer: String(word), hint: "Nhập từ tiếng Anh" }
        )
        .sort(() => Math.random() - 0.5);
      index = 0;
      results = [];
      render();
    }

    // Hiển thị câu hỏi hiện tại hoặc màn hình báo cáo
    function render(prefill = "") {
      if (index >= queue.length) {
        renderReport();
        return;
      }

      const current = queue[index];
      const percent = Math.round((index / queue.length) * 100);

      mount.innerHTML = `
        <div class="vq-card">
          <div class="vq-header">
            <span class="vq-title">${escapeHtml(title)}</span>
            <span class="vq-badge">${index + 1} / ${queue.length}</span>
          </div>
          <div class="vq-progress">
            <div class="vq-progress-bar" style="width:${percent}%"></div>
          </div>
          <div class="vq-prompt-wrap">
            <span class="vq-hint">${current.hint}</span>
            <h2 class="vq-prompt">${escapeHtml(current.prompt)}</h2>
          </div>
          <div class="vq-input-wrap">
            <input id="vq-input" class="vq-input" type="text" autocomplete="off" spellcheck="false" placeholder="Nhập câu trả lời...">
            <button id="vq-clear" class="vq-clear" type="button" aria-label="Xóa nội dung">×</button>
          </div>
          <div class="vq-actions">
            ${index > 0 ? '<button id="vq-back" class="vq-btn vq-btn-secondary" type="button" aria-label="Quay lại câu trước">←</button>' : ""}
            <button id="vq-next" class="vq-btn vq-btn-primary" type="button">${index === queue.length - 1 ? "Hoàn thành" : "Tiếp theo"}</button>
          </div>
        </div>
      `;

      const input = mount.querySelector("#vq-input");
      const clearBtn = mount.querySelector("#vq-clear");
      const nextBtn = mount.querySelector("#vq-next");
      const backBtn = mount.querySelector("#vq-back");

      input.value = prefill;
      const syncClear = () => {
        clearBtn.style.display = input.value.length > 0 ? "flex" : "none";
      };
      syncClear();
      input.focus();

      input.addEventListener("input", syncClear);
      clearBtn.addEventListener("click", () => {
        input.value = "";
        syncClear();
        input.focus();
      });

      const submit = () => {
        const userAns = input.value.trim();
        const isCorrect = userAns.toLowerCase() === current.answer.trim().toLowerCase();
        results.push({
          prompt: current.prompt,
          answer: current.answer,
          userAns,
          isCorrect
        });
        index++;
        render();
      };

      nextBtn.addEventListener("click", submit);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") submit();
      });

      if (backBtn) {
        backBtn.addEventListener("click", () => {
          const prev = results.pop();
          index--;
          render(prev ? prev.userAns : "");
        });
      }
    }

    // Hiển thị báo cáo cuối bài
    function renderReport() {
      const correctCount = results.filter((r) => r.isCorrect).length;
      const accuracy = Math.round((correctCount / results.length) * 100);

      reportText =
        `${title} — Kết quả: ${correctCount}/${results.length} (${accuracy}%)\n` +
        results
          .map((r) => `${r.isCorrect ? "✓" : "✗"} ${r.prompt}: ${r.userAns || "(bỏ trống)"} (Đáp án: ${r.answer})`)
          .join("\n");

      const rows = results
        .map(
          (r) => `
            <tr>
              <td>${escapeHtml(r.prompt)}</td>
              <td><span class="vq-pill ${r.isCorrect ? "vq-ok" : "vq-err"}">${escapeHtml(r.userAns || "—")}</span></td>
              <td>${escapeHtml(r.answer)}</td>
            </tr>
          `
        )
        .join("");

      mount.innerHTML = `
        <div class="vq-card">
          <div class="vq-header">
            <span class="vq-title">${escapeHtml(title)}</span>
            <span class="vq-badge">Hoàn tất</span>
          </div>
          <div class="vq-progress">
            <div class="vq-progress-bar" style="width:100%"></div>
          </div>
          <div class="vq-score-box">
            <p class="vq-score-num">${correctCount} / ${results.length}</p>
            <div class="vq-score-sub">Độ chính xác ${accuracy}%</div>
          </div>
          <div class="vq-table-wrap">
            <table class="vq-table">
              <thead>
                <tr><th>Đề bài</th><th>Bạn nhập</th><th>Đáp án</th></tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
          <div class="vq-actions">
            <button id="vq-copy" class="vq-btn vq-btn-secondary" type="button">Sao chép</button>
            <button id="vq-retry" class="vq-btn vq-btn-primary" type="button">Làm lại</button>
          </div>
        </div>
      `;

      const copyBtn = mount.querySelector("#vq-copy");
      copyBtn.addEventListener("click", () => {
        const ok = copyText(reportText);
        copyBtn.textContent = ok ? "Đã sao chép ✓" : "Không thể chép";
        setTimeout(() => {
          copyBtn.textContent = "Sao chép";
        }, 1800);
      });

      mount.querySelector("#vq-retry").addEventListener("click", resetQuiz);
    }

    resetQuiz();
  }

  // Xuất ra phạm vi toàn cục
  global.VocabQuiz = { start };
})(window);
