/**
 * VocabQuiz — Thư viện trả bài từ vựng sử dụng nguyên bản Material 3 (@material/web)
 *
 * Cách dùng sau khi đưa file này lên GitHub / jsDelivr:
 *   <script src="https://cdn.jsdelivr.net/gh/USER/REPO/vocab-quiz.js"></script>
 *   <script>
 *     VocabQuiz.start([
 *       ["apple", "quả táo"],
 *       ["book", "quyển sách"]
 *     ]);
 *   </script>
 */
(function (global) {
  "use strict";

  const STYLE_ID = "vq-m3-style";
  let m3ReadyPromise = null;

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
   * Nạp font Roboto, Material Symbols Rounded và các Web Component nguyên bản của Material 3
   */
  function loadMaterial3() {
    if (m3ReadyPromise) return m3ReadyPromise;

    const fonts = [
      "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap",
      "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,400,0,0"
    ];

    fonts.forEach((href) => {
      if (!document.querySelector(`link[href="${href}"]`)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      }
    });

    // Tải các thành phần nguyên bản từ @material/web (M3)
    const components = [
      "https://esm.run/@material/web/button/filled-button.js",
      "https://esm.run/@material/web/button/filled-tonal-button.js",
      "https://esm.run/@material/web/iconbutton/icon-button.js",
      "https://esm.run/@material/web/textfield/outlined-text-field.js",
      "https://esm.run/@material/web/progress/linear-progress.js",
      "https://esm.run/@material/web/chips/assist-chip.js",
      "https://esm.run/@material/web/divider/divider.js",
      "https://esm.run/@material/web/icon/icon.js",
      "https://esm.run/@material/web/elevation/elevation.js"
    ];

    m3ReadyPromise = Promise.all(components.map((url) => import(url))).catch(() => {
      // Dự phòng nếu môi trường ngoại tuyến không tải được CDN
    });

    return m3ReadyPromise;
  }

  /**
   * Chèn hệ thống Design Tokens chuẩn Material 3 (Light & Dark)
   */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      :root {
        --md-ref-typeface-brand: "Roboto", system-ui, -apple-system, sans-serif;
        --md-ref-typeface-plain: "Roboto", system-ui, -apple-system, sans-serif;
        --md-icon-font: "Material Symbols Rounded";

        /* Material 3 Baseline Light Color Scheme */
        --md-sys-color-primary: #3b608f;
        --md-sys-color-on-primary: #ffffff;
        --md-sys-color-primary-container: #d4e3ff;
        --md-sys-color-on-primary-container: #001c3a;
        --md-sys-color-secondary: #545f71;
        --md-sys-color-on-secondary: #ffffff;
        --md-sys-color-secondary-container: #d8e3f8;
        --md-sys-color-on-secondary-container: #111c2b;
        --md-sys-color-tertiary: #6d5677;
        --md-sys-color-tertiary-container: #f6d9ff;
        --md-sys-color-on-tertiary-container: #261430;
        --md-sys-color-error: #ba1a1a;
        --md-sys-color-on-error: #ffffff;
        --md-sys-color-error-container: #ffdad6;
        --md-sys-color-on-error-container: #410002;
        --md-sys-color-surface: #f8f9ff;
        --md-sys-color-surface-container-lowest: #ffffff;
        --md-sys-color-surface-container-low: #f2f3fa;
        --md-sys-color-surface-container: #eceef4;
        --md-sys-color-surface-container-high: #e7e8ee;
        --md-sys-color-on-surface: #191c20;
        --md-sys-color-on-surface-variant: #43474e;
        --md-sys-color-outline: #73777f;
        --md-sys-color-outline-variant: #c3c6cf;

        /* M3 Expressive Shape Tokens */
        --md-sys-shape-corner-medium: 12px;
        --md-sys-shape-corner-large: 16px;
        --md-sys-shape-corner-extra-large: 28px;
      }

      @media (prefers-color-scheme: dark) {
        :root {
          /* Material 3 Baseline Dark Color Scheme */
          --md-sys-color-primary: #a4c9fe;
          --md-sys-color-on-primary: #00315d;
          --md-sys-color-primary-container: #214876;
          --md-sys-color-on-primary-container: #d4e3ff;
          --md-sys-color-secondary: #bcc7db;
          --md-sys-color-on-secondary: #263141;
          --md-sys-color-secondary-container: #3c4758;
          --md-sys-color-on-secondary-container: #d8e3f8;
          --md-sys-color-tertiary: #d9bde3;
          --md-sys-color-tertiary-container: #543f5e;
          --md-sys-color-on-tertiary-container: #f6d9ff;
          --md-sys-color-error: #ffb4ab;
          --md-sys-color-on-error: #690005;
          --md-sys-color-error-container: #93000a;
          --md-sys-color-on-error-container: #ffdad6;
          --md-sys-color-surface: #111318;
          --md-sys-color-surface-container-lowest: #0c0e13;
          --md-sys-color-surface-container-low: #191c20;
          --md-sys-color-surface-container: #1d2024;
          --md-sys-color-surface-container-high: #272a2f;
          --md-sys-color-on-surface: #e1e2e8;
          --md-sys-color-on-surface-variant: #c3c6cf;
          --md-sys-color-outline: #8d9199;
          --md-sys-color-outline-variant: #43474e;
        }
      }

      .vq-root {
        font-family: var(--md-ref-typeface-plain);
        background-color: var(--md-sys-color-surface);
        color: var(--md-sys-color-on-surface);
        min-height: 100vh;
        margin: 0;
        padding: 20px 16px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      /* M3 Elevated Card Container */
      .vq-m3-card {
        position: relative;
        width: 100%;
        max-width: 480px;
        background-color: var(--md-sys-color-surface-container-low);
        color: var(--md-sys-color-on-surface);
        border-radius: var(--md-sys-shape-corner-extra-large);
        padding: 24px;
        box-sizing: border-box;
        --md-elevation-level: 1;
      }

      .vq-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }

      .vq-title {
        font-size: 16px;
        font-weight: 500;
        line-height: 24px;
        letter-spacing: 0.15px;
        color: var(--md-sys-color-on-surface-variant);
      }

      .vq-progress {
        width: 100%;
        margin-bottom: 20px;
        --md-linear-progress-track-shape: 999px;
      }

      .vq-prompt-surface {
        background-color: var(--md-sys-color-surface-container);
        border-radius: var(--md-sys-shape-corner-large);
        padding: 24px 16px;
        text-align: center;
        margin-bottom: 20px;
      }

      .vq-prompt-word {
        margin: 0;
        font-size: clamp(24px, 6vw, 32px);
        font-weight: 400;
        line-height: 1.28;
        color: var(--md-sys-color-on-surface);
        word-break: break-word;
      }

      .vq-field-wrap {
        margin-bottom: 20px;
      }

      .vq-field-wrap md-outlined-text-field {
        width: 100%;
      }

      .vq-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 12px;
      }

      .vq-actions .vq-grow {
        flex: 1;
        display: flex;
      }

      .vq-score-box {
        text-align: center;
        padding: 8px 0 18px;
      }

      .vq-score-num {
        margin: 0;
        font-size: 40px;
        font-weight: 500;
        line-height: 48px;
        color: var(--md-sys-color-primary);
      }

      .vq-score-sub {
        margin-top: 4px;
        font-size: 14px;
        color: var(--md-sys-color-on-surface-variant);
      }

      .vq-table-wrap {
        max-height: 310px;
        overflow-y: auto;
        background-color: var(--md-sys-color-surface-container-lowest);
        border: 1px solid var(--md-sys-color-outline-variant);
        border-radius: var(--md-sys-shape-corner-large);
        margin-bottom: 20px;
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
        z-index: 1;
        background-color: var(--md-sys-color-surface-container);
        color: var(--md-sys-color-on-surface-variant);
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.4px;
        padding: 12px;
        border-bottom: 1px solid var(--md-sys-color-outline-variant);
      }

      .vq-table td {
        padding: 11px 12px;
        border-bottom: 1px solid var(--md-sys-color-outline-variant);
        vertical-align: middle;
        word-break: break-word;
      }

      .vq-table tr:last-child td {
        border-bottom: none;
      }

      .vq-badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 500;
      }

      .vq-badge-ok {
        background-color: var(--md-sys-color-secondary-container);
        color: var(--md-sys-color-on-secondary-container);
      }

      .vq-badge-err {
        background-color: var(--md-sys-color-error-container);
        color: var(--md-sys-color-on-error-container);
      }

      .vq-notice {
        padding: 16px;
        border-radius: var(--md-sys-shape-corner-medium);
        background-color: var(--md-sys-color-error-container);
        color: var(--md-sys-color-on-error-container);
        font-size: 14px;
        text-align: center;
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Thoát ký tự đặc biệt để hiển thị an toàn trong HTML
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
   * Khởi chạy bài kiểm tra từ vựng với giao diện Material 3 nguyên bản
   * @param {Array<[string, string]>} vocabList - Mảng các cặp [từ, nghĩa]
   * @param {Object} [options] - Tùy chọn { title, target }
   */
  async function start(vocabList, options = {}) {
    ensureViewport();
    injectStyles();
    await loadMaterial3();

    const title = options.title || "Trả bài từ vựng";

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
      mount.innerHTML = `<div class="vq-m3-card"><md-elevation></md-elevation><div class="vq-notice">Danh sách từ vựng trống hoặc không hợp lệ.</div></div>`;
      return;
    }

    const validList = vocabList.filter((item) => Array.isArray(item) && item.length >= 2);
    if (validList.length === 0) {
      mount.innerHTML = `<div class="vq-m3-card"><md-elevation></md-elevation><div class="vq-notice">Mỗi mục cần có định dạng ["từ", "nghĩa"].</div></div>`;
      return;
    }

    let queue = [];
    let index = 0;
    let results = [];
    let reportText = "";

    // Trộn thứ tự và ngẫu nhiên hiển thị Từ hoặc Nghĩa
    function resetQuiz() {
      queue = validList
        .map(([word, meaning]) =>
          Math.random() < 0.5
            ? { prompt: String(word), answer: String(meaning), label: "Nhập nghĩa tương ứng" }
            : { prompt: String(meaning), answer: String(word), label: "Nhập từ tiếng Anh" }
        )
        .sort(() => Math.random() - 0.5);
      index = 0;
      results = [];
      render();
    }

    // Hiển thị câu hỏi hiện tại bằng các thành phần M3 nguyên bản
    function render(prefill = "") {
      if (index >= queue.length) {
        renderReport();
        return;
      }

      const current = queue[index];
      const progress = index / queue.length;

      mount.innerHTML = `
        <div class="vq-m3-card">
          <md-elevation></md-elevation>
          <div class="vq-header">
            <span class="vq-title">${escapeHtml(title)}</span>
            <md-assist-chip label="${index + 1} / ${queue.length}"></md-assist-chip>
          </div>
          <md-linear-progress class="vq-progress" value="${progress}"></md-linear-progress>
          <div class="vq-prompt-surface">
            <h2 class="vq-prompt-word">${escapeHtml(current.prompt)}</h2>
          </div>
          <div class="vq-field-wrap">
            <md-outlined-text-field
              id="vq-input"
              label="${escapeHtml(current.label)}"
              autocomplete="off"
              spellcheck="false">
              <md-icon-button id="vq-clear" slot="trailing-icon" type="button" aria-label="Xóa">
                <md-icon>close</md-icon>
              </md-icon-button>
            </md-outlined-text-field>
          </div>
          <div class="vq-actions">
            ${
              index > 0
                ? `<md-filled-tonal-button id="vq-back" type="button">
                    <md-icon slot="icon">arrow_back</md-icon>
                    Quay lại
                  </md-filled-tonal-button>`
                : ""
            }
            <md-filled-button id="vq-next" class="vq-grow" type="button">
              <md-icon slot="icon">${index === queue.length - 1 ? "check" : "arrow_forward"}</md-icon>
              ${index === queue.length - 1 ? "Hoàn thành" : "Tiếp theo"}
            </md-filled-button>
          </div>
        </div>
      `;

      const input = mount.querySelector("#vq-input");
      const clearBtn = mount.querySelector("#vq-clear");
      const nextBtn = mount.querySelector("#vq-next");
      const backBtn = mount.querySelector("#vq-back");

      input.value = prefill;
      const syncClear = () => {
        clearBtn.style.visibility = input.value.length > 0 ? "visible" : "hidden";
      };
      syncClear();
      requestAnimationFrame(() => input.focus());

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

    // Hiển thị báo cáo cuối bài bằng các thành phần M3 nguyên bản
    function renderReport() {
      const correctCount = results.filter((r) => r.isCorrect).length;
      const accuracy = Math.round((correctCount / results.length) * 100);

      // Nội dung xuất ra không kèm dòng tiêu đề ở đầu
      reportText =
        `Kết quả: ${correctCount}/${results.length} (${accuracy}%)\n` +
        results
          .map((r) => `${r.isCorrect ? "✓" : "✗"} ${r.prompt}: ${r.userAns || "(bỏ trống)"} (Đáp án: ${r.answer})`)
          .join("\n");

      const rows = results
        .map(
          (r) => `
            <tr>
              <td>${escapeHtml(r.prompt)}</td>
              <td><span class="vq-badge ${r.isCorrect ? "vq-badge-ok" : "vq-badge-err"}">${escapeHtml(r.userAns || "—")}</span></td>
              <td>${escapeHtml(r.answer)}</td>
            </tr>
          `
        )
        .join("");

      mount.innerHTML = `
        <div class="vq-m3-card">
          <md-elevation></md-elevation>
          <div class="vq-header">
            <span class="vq-title">${escapeHtml(title)}</span>
            <md-assist-chip label="Hoàn tất"></md-assist-chip>
          </div>
          <md-linear-progress class="vq-progress" value="1"></md-linear-progress>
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
            <md-filled-tonal-button id="vq-copy" type="button">
              <md-icon slot="icon">content_copy</md-icon>
              <span id="vq-copy-label">Sao chép</span>
            </md-filled-tonal-button>
            <md-filled-button id="vq-retry" class="vq-grow" type="button">
              <md-icon slot="icon">refresh</md-icon>
              Làm lại
            </md-filled-button>
          </div>
        </div>
      `;

      const copyBtn = mount.querySelector("#vq-copy");
      const copyLabel = mount.querySelector("#vq-copy-label");
      copyBtn.addEventListener("click", () => {
        const ok = copyText(reportText);
        copyLabel.textContent = ok ? "Đã sao chép" : "Lỗi chép";
        setTimeout(() => {
          copyLabel.textContent = "Sao chép";
        }, 1800);
      });

      mount.querySelector("#vq-retry").addEventListener("click", resetQuiz);
    }

    resetQuiz();
  }

  global.VocabQuiz = { version: "m3-1.0", start };
})(window);
