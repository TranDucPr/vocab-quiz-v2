/**
 * VocabQuiz — Thư viện trả bài từ vựng tối giản (Màu đơn sắc, không gradient)
 */
(function (global) {
  "use strict";

  const STYLE_ID = "vq-clean-style";

  /**
   * Đảm bảo thẻ viewport tồn tại trên trang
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
   * Nạp font Manrope và Inter để hiển thị chữ rõ nét, cân đối
   */
  function loadFonts() {
    const href = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Manrope:wght@600;700&display=swap";
    if (!document.querySelector(`link[href="${href}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
  }

  /**
   * Chèn CSS thuần màu đơn sắc (zero gradients)
   */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .vq-root {
        --vq-bg: #F4F6F8;
        --vq-card: #FFFFFF;
        --vq-border: #E5E7EB;
        --vq-text: #111827;
        --vq-muted: #6B7280;
        --vq-accent: #1A73E8;
        --vq-accent-hover: #1557B0;
        --vq-accent-soft: #E8F0FE;
        --vq-surface-sub: #F9FAFB;
        --vq-ok-bg: #ECFDF5;
        --vq-ok-text: #065F46;
        --vq-err-bg: #FEF2F2;
        --vq-err-text: #991B1B;

        font-family: "Inter", system-ui, -apple-system, sans-serif;
        background-color: var(--vq-bg);
        color: var(--vq-text);
        min-height: 100vh;
        margin: 0;
        padding: 20px 16px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .vq-card {
        width: 100%;
        max-width: 460px;
        background-color: var(--vq-card);
        border: 1px solid var(--vq-border);
        border-radius: 24px;
        padding: 28px 24px;
        box-sizing: border-box;
        box-shadow: 0 4px 20px rgba(17, 24, 39, 0.04);
      }

      .vq-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 14px;
      }

      .vq-pill {
        display: inline-flex;
        align-items: center;
        padding: 5px 12px;
        border-radius: 999px;
        background-color: var(--vq-accent-soft);
        color: var(--vq-accent);
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.01em;
      }

      .vq-counter {
        font-size: 13px;
        font-weight: 600;
        color: var(--vq-muted);
        font-variant-numeric: tabular-nums;
      }

      .vq-progress-track {
        width: 100%;
        height: 6px;
        background-color: #EEF2F6;
        border-radius: 999px;
        overflow: hidden;
        margin-bottom: 24px;
      }

      .vq-progress-fill {
        height: 100%;
        background-color: var(--vq-accent);
        border-radius: 999px;
        transition: width 0.25s ease;
      }

      .vq-prompt-box {
        background-color: var(--vq-surface-sub);
        border: 1px solid var(--vq-border);
        border-radius: 18px;
        padding: 28px 18px;
        text-align: center;
        margin-bottom: 20px;
      }

      .vq-prompt-text {
        margin: 0;
        font-family: "Manrope", "Inter", sans-serif;
        font-size: clamp(22px, 5.5vw, 28px);
        font-weight: 700;
        line-height: 1.3;
        color: var(--vq-text);
        word-break: break-word;
      }

      .vq-input-group {
        position: relative;
        display: flex;
        align-items: center;
        margin-bottom: 18px;
      }

      .vq-input {
        width: 100%;
        height: 50px;
        padding: 0 42px 0 16px;
        font-family: inherit;
        font-size: 15px;
        color: var(--vq-text);
        background-color: var(--vq-card);
        border: 1.5px solid var(--vq-border);
        border-radius: 14px;
        outline: none;
        box-sizing: border-box;
        transition: border-color 0.15s ease;
      }

      .vq-input::placeholder {
        color: #9CA3AF;
      }

      .vq-input:focus {
        border-color: var(--vq-accent);
      }

      .vq-clear-btn {
        position: absolute;
        right: 10px;
        width: 28px;
        height: 28px;
        border: none;
        border-radius: 50%;
        background-color: #F3F4F6;
        color: var(--vq-muted);
        font-size: 16px;
        line-height: 1;
        cursor: pointer;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 0;
      }

      .vq-clear-btn:hover {
        background-color: #E5E7EB;
        color: var(--vq-text);
      }

      .vq-actions {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .vq-btn {
        height: 46px;
        padding: 0 18px;
        border-radius: 14px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        border: 1px solid transparent;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }

      .vq-btn-primary {
        flex: 1;
        background-color: var(--vq-accent);
        color: #FFFFFF;
      }

      .vq-btn-primary:hover {
        background-color: var(--vq-accent-hover);
      }

      .vq-btn-secondary {
        background-color: var(--vq-surface-sub);
        color: var(--vq-text);
        border-color: var(--vq-border);
      }

      .vq-btn-secondary:hover {
        background-color: #F3F4F6;
      }

      .vq-btn-back {
        width: 46px;
        padding: 0;
        flex-shrink: 0;
      }

      .vq-summary {
        text-align: center;
        padding: 4px 0 18px;
      }

      .vq-score {
        margin: 0;
        font-family: "Manrope", "Inter", sans-serif;
        font-size: 36px;
        font-weight: 700;
        color: var(--vq-accent);
        line-height: 1.15;
      }

      .vq-accuracy {
        margin-top: 4px;
        font-size: 13px;
        font-weight: 500;
        color: var(--vq-muted);
      }

      .vq-list {
        max-height: 300px;
        overflow-y: auto;
        border: 1px solid var(--vq-border);
        border-radius: 16px;
        margin-bottom: 18px;
        background-color: var(--vq-card);
      }

      .vq-row {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--vq-border);
        font-size: 14px;
      }

      .vq-row:last-child {
        border-bottom: none;
      }

      .vq-row-main {
        flex: 1;
        min-width: 0;
      }

      .vq-row-prompt {
        font-weight: 600;
        color: var(--vq-text);
        margin-bottom: 3px;
        word-break: break-word;
      }

      .vq-row-ans {
        font-size: 13px;
        color: var(--vq-muted);
        word-break: break-word;
      }

      .vq-tag {
        flex-shrink: 0;
        padding: 3px 9px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 600;
      }

      .vq-tag-ok {
        background-color: var(--vq-ok-bg);
        color: var(--vq-ok-text);
      }

      .vq-tag-err {
        background-color: var(--vq-err-bg);
        color: var(--vq-err-text);
      }

      .vq-error-box {
        padding: 16px;
        border-radius: 14px;
        background-color: var(--vq-err-bg);
        color: var(--vq-err-text);
        font-size: 14px;
        text-align: center;
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Thoát ký tự đặc biệt tránh lỗi hiển thị HTML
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
   * Sao chép văn bản an toàn trong cả môi trường iframe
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
   * Khởi chạy mini-app trả bài từ vựng
   * @param {Array<[string, string]>} vocabList
   * @param {Object} [options]
   */
  function start(vocabList, options = {}) {
    ensureViewport();
    loadFonts();
    injectStyles();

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

    if (!Array.isArray(vocabList) || vocabList.length === 0) {
      mount.innerHTML = `<div class="vq-card"><div class="vq-error-box">Danh sách từ vựng trống hoặc không hợp lệ.</div></div>`;
      return;
    }

    const validList = vocabList.filter((item) => Array.isArray(item) && item.length >= 2);
    if (validList.length === 0) {
      mount.innerHTML = `<div class="vq-card"><div class="vq-error-box">Mỗi mục cần có định dạng ["từ", "nghĩa"].</div></div>`;
      return;
    }

    let queue = [];
    let index = 0;
    let results = [];
    let reportText = "";

    // Tạo lượt trả bài ngẫu nhiên chiều Anh → Việt hoặc Việt → Anh
    function resetQuiz() {
      queue = validList
        .map(([word, meaning]) =>
          Math.random() < 0.5
            ? { dir: "Anh → Việt", prompt: String(word), answer: String(meaning), placeholder: "Nhập nghĩa tiếng Việt..." }
            : { dir: "Việt → Anh", prompt: String(meaning), answer: String(word), placeholder: "Nhập từ tiếng Anh..." }
        )
        .sort(() => Math.random() - 0.5);
      index = 0;
      results = [];
      render();
    }

    // Hiển thị câu hỏi hiện tại
    function render(prefill = "") {
      if (index >= queue.length) {
        renderReport();
        return;
      }

      const current = queue[index];
      const pct = Math.round((index / queue.length) * 100);

      mount.innerHTML = `
        <div class="vq-card">
          <div class="vq-topbar">
            <span class="vq-pill">${escapeHtml(current.dir)}</span>
            <span class="vq-counter">${index + 1} / ${queue.length}</span>
          </div>
          <div class="vq-progress-track">
            <div class="vq-progress-fill" style="width: ${pct}%"></div>
          </div>
          <div class="vq-prompt-box">
            <h2 class="vq-prompt-text">${escapeHtml(current.prompt)}</h2>
          </div>
          <div class="vq-input-group">
            <input
              id="vq-input"
              class="vq-input"
              type="text"
              placeholder="${escapeHtml(current.placeholder)}"
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
            />
            <button id="vq-clear" class="vq-clear-btn" type="button" aria-label="Xóa">×</button>
          </div>
          <div class="vq-actions">
            ${
              index > 0
                ? `<button id="vq-back" class="vq-btn vq-btn-secondary vq-btn-back" type="button" title="Quay lại câu trước">←</button>`
                : ""
            }
            <button id="vq-next" class="vq-btn vq-btn-primary" type="button">
              ${index === queue.length - 1 ? "Hoàn thành" : "Tiếp theo"}
            </button>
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

      // Chuỗi báo cáo xuất ra không kèm tiêu đề thừa ở đầu
      reportText =
        `Kết quả: ${correctCount}/${results.length} (${accuracy}%)\n` +
        results
          .map((r) => `${r.isCorrect ? "✓" : "✗"} ${r.prompt}: ${r.userAns || "(bỏ trống)"} (Đáp án: ${r.answer})`)
          .join("\n");

      const rows = results
        .map(
          (r) => `
            <div class="vq-row">
              <div class="vq-row-main">
                <div class="vq-row-prompt">${escapeHtml(r.prompt)}</div>
                <div class="vq-row-ans">
                  Bạn nhập: <strong>${escapeHtml(r.userAns || "—")}</strong>
                  ${r.isCorrect ? "" : ` · Đáp án: <strong>${escapeHtml(r.answer)}</strong>`}
                </div>
              </div>
              <span class="vq-tag ${r.isCorrect ? "vq-tag-ok" : "vq-tag-err"}">
                ${r.isCorrect ? "✓ Đúng" : "✗ Sai"}
              </span>
            </div>
          `
        )
        .join("");

      mount.innerHTML = `
        <div class="vq-card">
          <div class="vq-topbar">
            <span class="vq-pill">Hoàn thành</span>
            <span class="vq-counter">${results.length} / ${results.length}</span>
          </div>
          <div class="vq-progress-track">
            <div class="vq-progress-fill" style="width: 100%"></div>
          </div>
          <div class="vq-summary">
            <p class="vq-score">${correctCount} / ${results.length}</p>
            <div class="vq-accuracy">Độ chính xác ${accuracy}%</div>
          </div>
          <div class="vq-list">${rows}</div>
          <div class="vq-actions">
            <button id="vq-copy" class="vq-btn vq-btn-secondary" type="button">Sao chép</button>
            <button id="vq-retry" class="vq-btn vq-btn-primary" type="button">Làm lại</button>
          </div>
        </div>
      `;

      const copyBtn = mount.querySelector("#vq-copy");
      copyBtn.addEventListener("click", () => {
        const ok = copyText(reportText);
        copyBtn.textContent = ok ? "Đã sao chép" : "Lỗi chép";
        setTimeout(() => {
          copyBtn.textContent = "Sao chép";
        }, 1800);
      });

      mount.querySelector("#vq-retry").addEventListener("click", resetQuiz);
    }

    resetQuiz();
  }

  global.VocabQuiz = { version: "clean-1.0", start };
})(window);
