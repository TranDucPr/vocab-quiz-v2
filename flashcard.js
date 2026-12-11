/**
 * FlashcardApp — Thư viện Flashcard tối giản (Màu đơn sắc, không gradient)
 * Hỗ trợ phát âm Anh–Mỹ qua dictionaryapi.dev, lật thẻ 3D và xuất báo cáo.
 */
(function (global) {
  "use strict";

  const STYLE_ID = "fc-minimal-style";
  let activeKeyHandler = null;

  /**
   * Đảm bảo thẻ viewport tồn tại để hiển thị tốt trên di động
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
   * Nạp font Manrope từ Google Fonts
   */
  function loadFonts() {
    const href = "https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&display=swap";
    if (!document.querySelector(`link[href="${href}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
    }
  }

  /**
   * Chèn CSS nội bộ (thuần màu đơn sắc, không gradient)
   */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .fc-root {
        --fc-bg: #F7F8FA;
        --fc-surface: #FFFFFF;
        --fc-border: #E5E7EB;
        --fc-text: #111827;
        --fc-muted: #6B7280;
        --fc-accent: #1A73E8;
        --fc-accent-hover: #1557B0;
        --fc-success: #16A34A;
        --fc-success-bg: #F0FDF4;
        --fc-danger: #DC2626;
        --fc-danger-bg: #FEF2F2;

        font-family: "Manrope", "Inter", system-ui, -apple-system, sans-serif;
        background-color: var(--fc-bg);
        color: var(--fc-text);
        min-height: 100vh;
        width: 100%;
        margin: 0;
        padding: 20px 16px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .fc-shell {
        width: 100%;
        max-width: 460px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      /* Header & Progress */
      .fc-header {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .fc-header-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .fc-title {
        margin: 0;
        font-size: 18px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--fc-text);
      }

      .fc-counter {
        font-size: 13px;
        font-weight: 700;
        color: var(--fc-muted);
        font-variant-numeric: tabular-nums;
        background-color: var(--fc-surface);
        border: 1px solid var(--fc-border);
        padding: 4px 10px;
        border-radius: 999px;
      }

      .fc-progress-track {
        width: 100%;
        height: 6px;
        background-color: var(--fc-border);
        border-radius: 999px;
        overflow: hidden;
      }

      .fc-progress-fill {
        height: 100%;
        background-color: var(--fc-accent);
        border-radius: 999px;
        transition: width 0.25s ease;
      }

      /* 3D Flip Card */
      .fc-scene {
        width: 100%;
        height: 280px;
        perspective: 1000px;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }

      .fc-card {
        position: relative;
        width: 100%;
        height: 100%;
        transform-style: preserve-3d;
        transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
      }

      .fc-card.is-flipped {
        transform: rotateY(180deg);
      }

      .fc-face {
        position: absolute;
        inset: 0;
        background-color: var(--fc-surface);
        border: 1px solid var(--fc-border);
        border-radius: 20px;
        padding: 28px 24px;
        box-sizing: border-box;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        box-shadow: 0 2px 10px rgba(17, 24, 39, 0.03);
      }

      .fc-face-back {
        transform: rotateY(180deg);
      }

      .fc-speak-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: 1px solid var(--fc-border);
        background-color: var(--fc-bg);
        color: var(--fc-text);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        padding: 0;
        transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;
      }

      .fc-speak-btn:hover {
        border-color: var(--fc-accent);
        color: var(--fc-accent);
        background-color: var(--fc-surface);
      }

      .fc-speak-btn.is-active {
        border-color: var(--fc-accent);
        background-color: var(--fc-accent);
        color: #FFFFFF;
      }

      .fc-speak-btn:active {
        transform: scale(0.95);
      }

      .fc-audio-note {
        position: absolute;
        bottom: 14px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 12px;
        font-weight: 600;
        color: var(--fc-muted);
        background-color: var(--fc-bg);
        border: 1px solid var(--fc-border);
        padding: 4px 10px;
        border-radius: 999px;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.2s ease;
      }

      .fc-audio-note.is-visible {
        opacity: 1;
      }

      .fc-word {
        margin: 0;
        font-size: clamp(28px, 6.5vw, 36px);
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--fc-text);
        word-break: break-word;
        line-height: 1.25;
      }

      .fc-meaning {
        margin: 0;
        font-size: clamp(24px, 5.5vw, 30px);
        font-weight: 700;
        color: var(--fc-accent);
        word-break: break-word;
        line-height: 1.3;
      }

      /* Action Buttons */
      .fc-actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .fc-btn {
        height: 48px;
        padding: 0 16px;
        border-radius: 12px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 700;
        cursor: pointer;
        border: 1px solid transparent;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
      }

      .fc-btn:active {
        transform: scale(0.98);
      }

      .fc-btn-danger {
        background-color: var(--fc-danger-bg);
        color: var(--fc-danger);
        border-color: #FECACA;
      }

      .fc-btn-danger:hover {
        background-color: #FECACA;
      }

      .fc-btn-success {
        background-color: var(--fc-success-bg);
        color: var(--fc-success);
        border-color: #BBF7D0;
      }

      .fc-btn-success:hover {
        background-color: #BBF7D0;
      }

      .fc-btn-primary {
        background-color: var(--fc-accent);
        color: #FFFFFF;
      }

      .fc-btn-primary:hover {
        background-color: var(--fc-accent-hover);
      }

      .fc-btn-secondary {
        background-color: var(--fc-surface);
        color: var(--fc-text);
        border-color: var(--fc-border);
      }

      .fc-btn-secondary:hover {
        background-color: var(--fc-bg);
      }

      /* Report Screen */
      .fc-report-card {
        background-color: var(--fc-surface);
        border: 1px solid var(--fc-border);
        border-radius: 20px;
        padding: 24px 20px;
        display: flex;
        flex-direction: column;
        gap: 18px;
        box-shadow: 0 2px 10px rgba(17, 24, 39, 0.03);
      }

      .fc-stats {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }

      .fc-stat-box {
        background-color: var(--fc-bg);
        border: 1px solid var(--fc-border);
        border-radius: 12px;
        padding: 14px 12px;
        text-align: center;
      }

      .fc-stat-num {
        font-size: 24px;
        font-weight: 800;
        line-height: 1.2;
      }

      .fc-stat-num.is-success {
        color: var(--fc-success);
      }

      .fc-stat-num.is-danger {
        color: var(--fc-danger);
      }

      .fc-stat-label {
        margin-top: 4px;
        font-size: 12px;
        font-weight: 600;
        color: var(--fc-muted);
      }

      .fc-list {
        max-height: 270px;
        overflow-y: auto;
        border: 1px solid var(--fc-border);
        border-radius: 12px;
      }

      .fc-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--fc-border);
        font-size: 14px;
      }

      .fc-row:last-child {
        border-bottom: none;
      }

      .fc-row-text {
        min-width: 0;
        flex: 1;
      }

      .fc-row-word {
        font-weight: 700;
        color: var(--fc-text);
        word-break: break-word;
      }

      .fc-row-mean {
        font-size: 13px;
        color: var(--fc-muted);
        margin-top: 2px;
        word-break: break-word;
      }

      .fc-pill {
        flex-shrink: 0;
        padding: 4px 10px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 700;
      }

      .fc-pill-ok {
        background-color: var(--fc-success-bg);
        color: var(--fc-success);
      }

      .fc-pill-rev {
        background-color: var(--fc-danger-bg);
        color: var(--fc-danger);
      }

      .fc-error {
        background-color: var(--fc-danger-bg);
        color: var(--fc-danger);
        border: 1px solid #FECACA;
        border-radius: 12px;
        padding: 16px;
        font-size: 14px;
        font-weight: 600;
        text-align: center;
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Bộ nhớ đệm URL âm thanh từ Dictionary API theo từ khóa viết thường
   */
  const audioCache = new Map();
  let currentAudio = null;

  /**
   * Chuẩn hóa URL âm thanh (xử lý trường hợp đường dẫn bắt đầu bằng //)
   */
  function normalizeAudioUrl(url) {
    const clean = String(url || "").trim();
    if (!clean) return "";
    return clean.startsWith("//") ? "https:" + clean : clean;
  }

  /**
   * Tìm URL audio Anh–Mỹ (-us) từ kết quả trả về của dictionaryapi.dev
   */
  function pickUsAudioUrl(entries) {
    if (!Array.isArray(entries)) return null;
    let fallbackUrl = null;

    for (const entry of entries) {
      if (!Array.isArray(entry.phonetics)) continue;
      for (const ph of entry.phonetics) {
        const url = normalizeAudioUrl(ph && ph.audio);
        if (!url) continue;
        const lower = url.toLowerCase();
        if (lower.includes("-us.") || lower.includes("-us-") || lower.includes("/us/") || lower.endsWith("-us.mp3")) {
          return url;
        }
        if (!fallbackUrl) {
          fallbackUrl = url;
        }
      }
    }
    return fallbackUrl;
  }

  /**
   * Lấy và lưu đệm URL audio từ dictionaryapi.dev
   */
  async function fetchAudioUrl(word) {
    const key = String(word || "").trim().toLowerCase();
    if (!key) return { url: null, error: "empty" };
    if (audioCache.has(key)) return audioCache.get(key);

    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`);
      if (!res.ok) {
        const result = { url: null, error: "not_found" };
        audioCache.set(key, result);
        return result;
      }
      const data = await res.json();
      const url = pickUsAudioUrl(data);
      const result = { url, error: url ? null : "no_audio" };
      audioCache.set(key, result);
      return result;
    } catch (_) {
      return { url: null, error: "network" };
    }
  }

  /**
   * Hiển thị thông báo ngắn gọn khi API không có audio hoặc bị chặn mạng
   */
  function showAudioNote(noteEl, text) {
    if (!noteEl) return;
    noteEl.textContent = text;
    noteEl.classList.add("is-visible");
    clearTimeout(noteEl._timer);
    noteEl._timer = setTimeout(() => {
      noteEl.classList.remove("is-visible");
    }, 2200);
  }

  /**
   * Phát âm thanh gốc từ dictionaryapi.dev
   */
  async function speakWord(word, btnEl, noteEl) {
    const key = String(word || "").trim().toLowerCase();
    if (!key) return;

    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
    if (btnEl) btnEl.classList.add("is-active");

    const result = audioCache.has(key) ? audioCache.get(key) : await fetchAudioUrl(key);

    if (!result.url) {
      if (btnEl) btnEl.classList.remove("is-active");
      const msg = result.error === "network"
        ? "Không kết nối được dictionaryapi.dev"
        : "Từ này chưa có audio trên dictionaryapi.dev";
      showAudioNote(noteEl, msg);
      return;
    }

    try {
      const audio = new Audio(result.url);
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        if (btnEl) btnEl.classList.remove("is-active");
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        if (btnEl) btnEl.classList.remove("is-active");
        showAudioNote(noteEl, "Không thể phát tệp âm thanh");
      };
      await audio.play();
    } catch (_) {
      if (btnEl) btnEl.classList.remove("is-active");
      showAudioNote(noteEl, "Trình duyệt chặn phát âm thanh");
    }
  }

  /**
   * Thoát ký tự đặc biệt để tránh lỗi hiển thị HTML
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
   * Khởi chạy mini-app Flashcard
   * @param {Array<[string, string]>} items Danh sách từ vựng [["từ", "nghĩa"], ...]
   * @param {Object} [opts] Tùy chọn { target, title }
   */
  function start(items, opts = {}) {
    ensureViewport();
    loadFonts();
    injectStyles();

    // Gỡ listener bàn phím cũ nếu gọi start() nhiều lần
    if (activeKeyHandler) {
      document.removeEventListener("keydown", activeKeyHandler);
      activeKeyHandler = null;
    }

    let mount = opts.target
      ? (typeof opts.target === "string" ? document.querySelector(opts.target) : opts.target)
      : null;

    if (!mount) {
      document.body.style.margin = "0";
      mount = document.getElementById("fc-app-root");
      if (!mount) {
        mount = document.createElement("div");
        mount.id = "fc-app-root";
        document.body.appendChild(mount);
      }
    }
    mount.className = "fc-root";

    if (!Array.isArray(items) || items.length === 0) {
      mount.innerHTML = `<div class="fc-shell"><div class="fc-error">Danh sách từ vựng trống hoặc không hợp lệ.</div></div>`;
      return;
    }

    const validItems = items
      .filter((item) => Array.isArray(item) && item.length >= 2)
      .map((item, idx) => ({
        id: idx,
        word: String(item[0]).trim(),
        meaning: String(item[1]).trim()
      }));

    if (validItems.length === 0) {
      mount.innerHTML = `<div class="fc-shell"><div class="fc-error">Mỗi thẻ cần có định dạng ["từ tiếng Anh", "nghĩa tiếng Việt"].</div></div>`;
      return;
    }

    const title = opts.title || "Flashcard";
    let queue = [];
    let mastered = [];
    let missedSet = new Set();
    let isFlipped = false;
    let isDone = false;

    // Khởi tạo lại phiên học mới
    function resetSession() {
      queue = validItems.map((item) => ({ ...item }));
      mastered = [];
      missedSet = new Set();
      isFlipped = false;
      isDone = false;
      renderCard();
    }

    // Xử lý lật thẻ
    function toggleFlip() {
      if (isDone) return;
      isFlipped = !isFlipped;
      const cardEl = mount.querySelector("#fc-card");
      if (cardEl) {
        cardEl.classList.toggle("is-flipped", isFlipped);
      }
    }

    // Xử lý "Chưa thuộc" -> đưa thẻ xuống cuối hàng đợi và ghi nhận cần ôn
    function markMissed() {
      if (isDone || queue.length === 0) return;
      const current = queue.shift();
      missedSet.add(current.id);
      queue.push(current);
      isFlipped = false;
      renderCard();
    }

    // Xử lý "Đã thuộc" -> chuyển sang thẻ tiếp theo
    function markMastered() {
      if (isDone || queue.length === 0) return;
      const current = queue.shift();
      mastered.push(current);
      isFlipped = false;
      if (queue.length === 0) {
        isDone = true;
        renderReport();
      } else {
        renderCard();
      }
    }

    // Hiển thị màn hình thẻ hiện tại
    function renderCard() {
      const current = queue[0];
      const total = validItems.length;
      const currentStep = Math.min(mastered.length + 1, total);
      const progressPct = Math.round((mastered.length / total) * 100);

      mount.innerHTML = `
        <div class="fc-shell">
          <div class="fc-header">
            <div class="fc-header-row">
              <h1 class="fc-title">${escapeHtml(title)}</h1>
              <span class="fc-counter">${currentStep} / ${total}</span>
            </div>
            <div class="fc-progress-track">
              <div class="fc-progress-fill" style="width: ${progressPct}%"></div>
            </div>
          </div>

          <div class="fc-scene" id="fc-scene" role="button" tabindex="0" aria-label="Lật thẻ">
            <div class="fc-card" id="fc-card">
              <div class="fc-face fc-face-front">
                <button
                  type="button"
                  class="fc-speak-btn"
                  id="fc-speak"
                  aria-label="Phát âm"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                  </svg>
                </button>
                <p class="fc-word">${escapeHtml(current.word)}</p>
                <span class="fc-audio-note" id="fc-audio-note" aria-live="polite"></span>
              </div>

              <div class="fc-face fc-face-back">
                <p class="fc-meaning">${escapeHtml(current.meaning)}</p>
              </div>
            </div>
          </div>

          <div class="fc-actions">
            <button type="button" class="fc-btn fc-btn-danger" id="fc-miss">
              Chưa thuộc
            </button>
            <button type="button" class="fc-btn fc-btn-success" id="fc-know">
              Đã thuộc
            </button>
          </div>
        </div>
      `;

      const scene = mount.querySelector("#fc-scene");
      const speakBtn = mount.querySelector("#fc-speak");
      const audioNote = mount.querySelector("#fc-audio-note");
      const missBtn = mount.querySelector("#fc-miss");
      const knowBtn = mount.querySelector("#fc-know");

      // Tải trước URL audio từ dictionaryapi.dev để phát ngay khi người dùng bấm loa
      fetchAudioUrl(current.word);

      scene.addEventListener("click", toggleFlip);
      speakBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        speakWord(current.word, speakBtn, audioNote);
      });
      missBtn.addEventListener("click", markMissed);
      knowBtn.addEventListener("click", markMastered);
    }

    // Hiển thị màn hình báo cáo tổng kết
    function renderReport() {
      const total = validItems.length;
      const reviewCount = missedSet.size;
      const firstTryCount = total - reviewCount;

      const reportItems = validItems.map((item) => ({
        ...item,
        neededReview: missedSet.has(item.id)
      }));

      const plainReport =
        `Thuộc ngay: ${firstTryCount}/${total} · Cần ôn lại: ${reviewCount}\n` +
        reportItems
          .map((item) => `${item.neededReview ? "↻" : "✓"} ${item.word} — ${item.meaning}`)
          .join("\n");

      const rowsHtml = reportItems
        .map(
          (item) => `
            <div class="fc-row">
              <div class="fc-row-text">
                <div class="fc-row-word">${escapeHtml(item.word)}</div>
                <div class="fc-row-mean">${escapeHtml(item.meaning)}</div>
              </div>
              <span class="fc-pill ${item.neededReview ? "fc-pill-rev" : "fc-pill-ok"}">
                ${item.neededReview ? "↻ Cần ôn lại" : "✓ Thuộc ngay"}
              </span>
            </div>
          `
        )
        .join("");

      mount.innerHTML = `
        <div class="fc-shell">
          <div class="fc-header">
            <div class="fc-header-row">
              <h1 class="fc-title">${escapeHtml(title)}</h1>
              <span class="fc-counter">${total} / ${total}</span>
            </div>
            <div class="fc-progress-track">
              <div class="fc-progress-fill" style="width: 100%"></div>
            </div>
          </div>

          <div class="fc-report-card">
            <div class="fc-stats">
              <div class="fc-stat-box">
                <div class="fc-stat-num is-success">${firstTryCount}</div>
                <div class="fc-stat-label">Thuộc ngay</div>
              </div>
              <div class="fc-stat-box">
                <div class="fc-stat-num is-danger">${reviewCount}</div>
                <div class="fc-stat-label">Cần ôn lại</div>
              </div>
            </div>

            <div class="fc-list">${rowsHtml}</div>

            <div class="fc-actions">
              <button type="button" class="fc-btn fc-btn-secondary" id="fc-copy">
                Sao chép
              </button>
              <button type="button" class="fc-btn fc-btn-primary" id="fc-retry">
                Học lại
              </button>
            </div>
          </div>
        </div>
      `;

      const copyBtn = mount.querySelector("#fc-copy");
      copyBtn.addEventListener("click", () => {
        const ok = copyText(plainReport);
        copyBtn.textContent = ok ? "Đã chép" : "Lỗi chép";
        setTimeout(() => {
          copyBtn.textContent = "Sao chép";
        }, 1800);
      });

      mount.querySelector("#fc-retry").addEventListener("click", resetSession);
    }

    // Gắn phím tắt điều khiển (Space, ArrowLeft/1, ArrowRight/2)
    activeKeyHandler = function (e) {
      if (isDone) return;
      if (e.code === "Space") {
        e.preventDefault();
        toggleFlip();
      } else if (e.key === "ArrowLeft" || e.key === "1") {
        e.preventDefault();
        markMissed();
      } else if (e.key === "ArrowRight" || e.key === "2") {
        e.preventDefault();
        markMastered();
      }
    };
    document.addEventListener("keydown", activeKeyHandler);

    resetSession();
  }

  global.FlashcardApp = {
    version: "1.0.0",
    start
  };
})(window);
