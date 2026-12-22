/* ==========================================================================
   경주 삼성 시스템에어컨 설치서비스 전문점 — 홍보 홈페이지 스크립트
   설정은 js/config.js 에서 수정하세요.
   ========================================================================== */
(function () {
  "use strict";

  const C = window.SITE_CONFIG || {};
  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ---------------------------------------------------------------- 유틸 */
  const telHref = () => "tel:" + String(C.phone || "").replace(/[^0-9+]/g, "");
  const isPlaceholderPhone = () => /^0*[-\s]*$/.test(String(C.phone || "")) || /0000/.test(String(C.phone || ""));

  let toastTimer = null;
  function toast(msg, ms) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), ms || 3200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) { /* fall through */ }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  const isMobile = () => /Android|iPhone|iPad|iPod|Mobile|KAKAOTALK/i.test(navigator.userAgent);

  const escHtml = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const starText = (n) => { const k = Math.max(1, Math.min(5, Number(n) || 5)); return "★★★★★".slice(0, k) + "☆☆☆☆☆".slice(0, 5 - k); };

  /* ------------------------------------------------- 기본 정보 바인딩 */
  function bindInfo() {
    $$("[data-bind]").forEach((el) => {
      const key = el.getAttribute("data-bind");
      const val = C[key];
      if (val !== undefined && val !== null && String(val) !== "") el.textContent = val;
    });
    $$("[data-tel]").forEach((a) => a.setAttribute("href", telHref()));
    const y = $("#year");
    if (y) y.textContent = new Date().getFullYear();

    buildFooterMeta();
    hidePlaceholderRows();

    // 전화번호 자리표시 상태면 안내
    if (isPlaceholderPhone()) {
      $$("[data-tel]").forEach((a) => {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          toast("대표 전화번호를 config.js 에서 먼저 입력해 주세요.");
        });
      });
    }
  }


  /* 아직 받지 못한 값(자리표시자)은 화면에서 감춥니다. */
  const isPlaceholderText = (v) => /OO|0000|000-00/.test(String(v || ""));

  function buildFooterMeta() {
    const el = $("#footerMeta");
    if (!el) return;
    const parts = [];
    if (C.ceo) parts.push("대표 " + C.ceo);
    if (C.bizNo && !isPlaceholderText(C.bizNo)) parts.push("사업자등록번호 " + C.bizNo);
    if (C.address && !isPlaceholderText(C.address)) parts.push(C.address);
    if (C.phone) parts.push('<a href="' + telHref() + '">' + C.phone + "</a>");
    el.innerHTML = parts.join(" · ");
  }

  function hidePlaceholderRows() {
    $$('.contact-list [data-bind="bizNo"], .contact-list [data-bind="address"]').forEach((dd) => {
      if (isPlaceholderText(dd.textContent)) {
        const row = dd.closest("div");
        if (row) row.style.display = "none";
      }
    });
  }

  /* ------------------------------------------------------- SNS 아이콘 */
  const SNS_ICONS = {
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/></svg>',
    blog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v16h16"/><path d="M8 15V9"/><path d="M12 15V6"/><path d="M16 15v-4"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>'
  };
  const SNS_META = {
    youtube:   { name: "유튜브",     desc: "시공 과정 영상" },
    blog:      { name: "네이버 블로그", desc: "현장 사진과 후기" },
    instagram: { name: "인스타그램",  desc: "일상 시공 사진" }
  };

  function openSns(platform, e) {
    const url = C.sns && C.sns[platform];
    if (!url) {
      e.preventDefault();
      toast(SNS_META[platform].name + " 계정 주소를 준비 중입니다. 곧 연결해 드릴게요.");
      return;
    }
    // 새 창(새 탭)으로 열기
    e.preventDefault();
    window.open(url, "_blank", "noopener,noreferrer");
  }

  function renderSnsRow() {
    $$("[data-sns]").forEach((row) => {
      row.innerHTML = "";
      Object.keys(SNS_META).forEach((key) => {
        const a = document.createElement("a");
        a.className = "sns-btn " + key;
        a.href = (C.sns && C.sns[key]) || "#";
        a.innerHTML = SNS_ICONS[key];
        a.setAttribute("aria-label", SNS_META[key].name + " 새 창으로 열기");
        a.setAttribute("title", SNS_META[key].name);
        a.addEventListener("click", (e) => openSns(key, e));
        row.appendChild(a);
      });
    });

    const cards = $("#snsCards");
    if (cards) {
      cards.innerHTML = "";
      Object.keys(SNS_META).forEach((key) => {
        const a = document.createElement("a");
        a.className = "sns-card";
        a.href = (C.sns && C.sns[key]) || "#";
        a.innerHTML =
          '<span class="sns-btn ' + key + '">' + SNS_ICONS[key] + "</span>" +
          "<span><strong>" + SNS_META[key].name + "</strong>" +
          "<small>" + SNS_META[key].desc + (C.sns && C.sns[key] ? "" : " · 준비 중") + "</small></span>" +
          '<span class="arrow" aria-hidden="true">›</span>';
        a.setAttribute("aria-label", SNS_META[key].name + " 새 창으로 열기");
        a.addEventListener("click", (e) => openSns(key, e));
        cards.appendChild(a);
      });
    }
  }

  /* ------------------------------------------------------- 시공 사례 */
  const works = Array.isArray(C.works) ? C.works : [];
  let visibleWorks = works.slice();

  function renderWorks() {
    const grid = $("#workGrid");
    if (!grid) return;
    grid.innerHTML = "";
    works.forEach((w, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "work-card";
      btn.dataset.cat = w.cat;
      btn.dataset.index = String(i);
      btn.setAttribute("aria-label", w.title + " — 사진 크게 보기");
      btn.innerHTML =
        '<img src="' + w.img + '" alt="' + w.title + ' 시공 사진" loading="lazy" width="1200" height="896">' +
        '<span class="work-body">' +
          '<span class="work-cat">' + w.catName + "</span>" +
          "<h3>" + w.title + "</h3>" +
          '<span class="work-meta">' +
            (w.spec ? "<span>" + w.spec + "</span>" : "") +
            (w.place ? '<span class="dot" aria-hidden="true"></span><span>' + w.place + "</span>" : "") +
          "</span>" +
        "</span>";
      btn.addEventListener("click", () => openLightbox(i));
      grid.appendChild(btn);
    });
    applyFilter("all");
  }

  function applyFilter(cat) {
    const cards = $$(".work-card");
    visibleWorks = [];
    cards.forEach((card) => {
      const match = cat === "all" || card.dataset.cat === cat;
      card.style.display = match ? "" : "none";
      if (match) visibleWorks.push(Number(card.dataset.index));
    });
    $$(".chip").forEach((chip) => {
      const on = chip.dataset.filter === cat;
      chip.classList.toggle("is-active", on);
      chip.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function wireFilters() {
    $$(".chip").forEach((chip) => {
      chip.addEventListener("click", () => applyFilter(chip.dataset.filter));
    });
  }

  /* ------------------------------------------------------- 라이트박스 */
  let lbPos = 0;
  function openLightbox(index) {
    const lb = $("#lightbox");
    if (!lb) return;
    lbPos = visibleWorks.indexOf(index);
    if (lbPos < 0) lbPos = 0;
    paintLightbox();
    lb.hidden = false;
    document.body.classList.add("lb-open");
    $(".lb-close", lb).focus();
  }

  function paintLightbox() {
    const idx = visibleWorks[lbPos];
    const w = works[idx];
    if (!w) return;
    const img = $("#lbImage");
    img.src = w.img;
    img.alt = w.title + " 시공 사진";
    $("#lbCaption").textContent = w.title + " · " + w.catName + (w.spec ? " · " + w.spec : "") + (w.place ? " · " + w.place : "");
    const many = visibleWorks.length > 1;
    $(".lb-prev").style.visibility = many ? "visible" : "hidden";
    $(".lb-next").style.visibility = many ? "visible" : "hidden";
  }

  function closeLightbox() {
    $("#lightbox").hidden = true;
    document.body.classList.remove("lb-open");
  }

  function stepLightbox(dir) {
    if (visibleWorks.length < 2) return;
    lbPos = (lbPos + dir + visibleWorks.length) % visibleWorks.length;
    paintLightbox();
  }

  function wireLightbox() {
    const lb = $("#lightbox");
    if (!lb) return;
    $(".lb-close", lb).addEventListener("click", closeLightbox);
    $(".lb-prev", lb).addEventListener("click", () => stepLightbox(-1));
    $(".lb-next", lb).addEventListener("click", () => stepLightbox(1));
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ---------------------------------------------------------- 후기 */
  let cloudReviews = null;   // 저장소(구글 시트)에서 불러온 후기. 실패하면 null
  const hasCloudReviews = () => !!(C.reviewApiUrl && /^https?:\/\//.test(String(C.reviewApiUrl)));

  function currentReviews() {
    if (Array.isArray(cloudReviews)) return cloudReviews;
    return Array.isArray(C.reviews) ? C.reviews : [];
  }

  function prettyReviewDate(v) {
    if (!v) return "";
    const d = new Date(v);
    if (isNaN(d.getTime())) return "";
    return d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
  }

  function renderReviews(list) {
    const grid = $("#reviewGrid");
    const empty = $("#reviewEmpty");
    if (!grid) return;
    const items = Array.isArray(list) ? list : currentReviews();
    grid.innerHTML = "";
    grid.hidden = items.length === 0;
    if (empty) empty.hidden = items.length > 0;
    items.forEach((r) => {
      const k = Math.max(1, Math.min(5, Number(r.stars) || 5));
      const li = document.createElement("li");
      li.className = "review-card" + (r.fresh ? " is-new" : "");
      const date = prettyReviewDate(r.t);
      li.innerHTML =
        '<div class="review-stars" aria-label="5점 만점에 ' + k + '점">' + starText(k) + "</div>" +
        "<p>" + escHtml(String(r.text || "").slice(0, 400)) + "</p>" +
        '<div class="review-who">' + escHtml(r.name) + (r.area ? " · " + escHtml(r.area) : "") + (date ? " · " + escHtml(date) : "") + "</div>";
      grid.appendChild(li);
    });
  }

  /* JSONP 요청 (구글 Apps Script 응답을 script 태그로 받기) */
  function jsonpGet(url, cb, timeoutMs) {
    const cbName = "__gj_reviews_" + Math.random().toString(36).slice(2);
    let settled = false;
    const s = document.createElement("script");
    let timer = null;
    const finish = (data) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      if (s.parentNode) s.parentNode.removeChild(s);
      cb(data);
    };
    timer = setTimeout(() => finish(null), timeoutMs || 7000);
    window[cbName] = (data) => finish(data);
    s.onerror = () => finish(null);
    s.src = url + (url.indexOf("?") >= 0 ? "&" : "?") + "callback=" + cbName;
    document.head.appendChild(s);
  }

  function loadCloudReviews(cb) {
    if (!hasCloudReviews()) { if (cb) cb(false); return; }
    jsonpGet(C.reviewApiUrl, (data) => {
      if (Array.isArray(data)) {
        cloudReviews = data.slice(0, 30);
        renderReviews(cloudReviews);
        if (cb) cb(true);
      } else {
        renderReviews();
        if (cb) cb(false);
      }
    });
  }

  /* reviewApiUrl 이 있으면 안내 문구와 버튼 이름을 '바로 등록'에 맞춥니다. */
  function applyReviewModeText() {
    if (!hasCloudReviews()) return;
    const desc = $("#reviews .section-desc");
    if (desc) desc.innerHTML = "시공을 마친 고객이 남긴 이야기입니다. 후기를 남겨 주시면 바로 아래에 등록됩니다.";
    const formDesc = $("#reviewForm .review-form-desc");
    if (formDesc) formDesc.innerHTML = "시공을 받으신 고객님의 후기를 기다립니다. 아래 내용을 적고 <strong>후기 등록하기</strong>를 누르면 바로 등록됩니다.";
    const btn = $("#btnReviewSms");
    if (btn) btn.textContent = "후기 등록하기";
    const alt = $("#btnReviewSmsAlt");
    if (alt) alt.hidden = false;
  }

  /* -------------------------------------------- 홈 화면에 추가 (PWA) */
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
  });

  function wireInstall() {
    const btn = $("#btnInstall");
    const dlg = $("#installDialog");
    const closeBtn = $("#btnInstallClose");
    if (closeBtn && dlg) closeBtn.addEventListener("click", () => dlg.close());
    if (dlg) dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    if (!btn) return;
    btn.addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        try { await installPrompt.userChoice; } catch (e) { /* 무시 */ }
        installPrompt = null;
        return;
      }
      if (dlg && typeof dlg.showModal === "function") {
        if (!dlg.open) dlg.showModal();
        return;
      }
      toast("아이폰은 공유 → 홈 화면에 추가, 안드로이드는 ⋮ → 홈 화면에 추가를 눌러 주세요.", 5200);
    });
  }

  function registerSW() {
    if (!("serviceWorker" in navigator)) return;
    if (location.protocol !== "https:" && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }

  /* -------------------------------------------------- 카톡으로 보내기 */
  function wireShare() {
    const btn = $("#btnShare");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const url = location.href.split("#")[0];
      const title = C.legalName || document.title;
      const text = (C.brand || "시스템에어컨") + " · 설치·수리·견적 안내";
      if (navigator.share) {
        try { await navigator.share({ title: title, text: text, url: url }); return; }
        catch (e) { if (e && e.name === "AbortError") return; }
      }
      const ok = await copyText(url);
      toast(ok ? "주소를 복사했어요. 카카오톡에 붙여넣어 보내 주세요." : "카카오톡에 보낼 주소: " + url, 4200);
    });
  }

  /* ------------------------------------------------------ 후기 남기기 */
  function storeGet(key) {
    try { return window.localStorage ? localStorage.getItem(key) : null; } catch (e) { return null; }
  }
  function storeSet(key, val) {
    try { if (window.localStorage) localStorage.setItem(key, val); } catch (e) { /* 무시 */ }
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* 문자로 후기 보내기 (저장소가 없거나, 문의로 접수할 때) */
  async function sendReviewSms(n, area, k, t) {
    let body = "[시공 후기]\n이름: " + n + "\n";
    if (area) body += "지역·분야: " + area + "\n";
    body += "별점: " + starText(k) + "\n후기: " + t + "\n\n(" + (C.brand || "홈페이지") + " 후기 접수)";
    const digits = normalizePhone(C.phone);
    if (!digits || isPlaceholderPhone()) {
      toast("대표 전화번호가 아직 등록되지 않았습니다. 전화 상담을 이용해 주세요.", 4200);
      return;
    }
    window.location.href = "sms:" + digits + "?&body=" + encodeURIComponent(body);
    if (!isMobile()) {
      const ok = await copyText(body);
      toast(ok ? "후기 내용을 복사했습니다. 휴대폰에서 문자로 보내 주세요." : "휴대폰에서 열면 문자 앱으로 연결됩니다.", 4200);
    } else {
      toast("문자 앱이 열립니다. 내용을 확인하고 '보내기'만 눌러 주세요.", 4200);
    }
  }

  /* 저장소(Apps Script)로 후기 보내기 — 응답을 읽지 않는 no-cors POST */
  async function postCloudReview(rev) {
    try {
      await fetch(C.reviewApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(rev)
      });
      return true;
    } catch (e) { return false; }
  }

  /* 등록 직후 목록을 다시 불러와 확인 */
  async function waitForCloudReview(rev) {
    for (let i = 0; i < 4; i++) {
      await sleep(i === 0 ? 1200 : 1800);
      const list = await new Promise((res) => jsonpGet(C.reviewApiUrl, (d) => res(Array.isArray(d) ? d : null), 6000));
      if (list) {
        cloudReviews = list.slice(0, 30);
        const found = list.some((r) => String(r.text || "").trim() === rev.text && String(r.name || "").trim() === rev.name);
        renderReviews(cloudReviews.map((r) => (String(r.text || "").trim() === rev.text && String(r.name || "").trim() === rev.name) ? Object.assign({ fresh: true }, r) : r));
        if (found) return true;
      }
    }
    return false;
  }

  function wireReviewForm() {
    const rf = $("#reviewForm");
    if (!rf) return;
    const rName = $("#r-name"), rArea = $("#r-area"), rStars = $("#r-stars"), rText = $("#r-text"), rAgree = $("#r-agree"), rHp = $("#r-hp");
    const collect = () => {
      const n = (rName.value || "").trim().slice(0, 20);
      const a = (rArea.value || "").trim().slice(0, 30);
      const t = (rText.value || "").trim();
      const k = Number(rStars.value) || 5;
      if (n.length < 1) { toast("이름(닉네임)을 적어 주세요."); rName.focus(); return null; }
      if (t.length < 5) { toast("후기 내용을 조금 더 적어 주세요."); rText.focus(); return null; }
      if (/(https?:\/\/|www\.|\.com\b|\.kr\b|\.net\b)/i.test(t)) { toast("주소가 들어간 후기는 등록할 수 없어요."); rText.focus(); return null; }
      if (!rAgree.checked) { toast("후기 게시 동의에 체크해 주세요."); rAgree.focus(); return null; }
      return { name: n, area: a, stars: k, text: t };
    };

    rf.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = collect();
      if (!data) return;

      // 저장소가 없으면 지금처럼 문자로 접수
      if (!hasCloudReviews()) { sendReviewSms(data.name, data.area, data.stars, data.text); return; }

      if (rHp && rHp.value) return;   // 봇 차단
      const last = Number(storeGet("gjReviewAt") || 0);
      if (Date.now() - last < 24 * 3600 * 1000) {
        toast("오늘은 이미 후기를 등록하셨습니다. 감사합니다!", 4200);
        return;
      }

      const btn = $("#btnReviewSms");
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = "등록하는 중…";
      try {
        const rev = {
          name: data.name,
          area: data.area,
          stars: data.stars,
          text: data.text.slice(0, 400),
          _hp: ""
        };
        const sent = await postCloudReview(rev);
        if (!sent) { toast("등록에 실패했어요. 잠시 뒤 다시 시도해 주세요.", 4200); return; }
        const ok = await waitForCloudReview(rev);
        if (ok) {
          storeSet("gjReviewAt", String(Date.now()));
          rf.reset();
          toast("후기가 등록되었습니다. 감사합니다!", 4200);
          const grid = $("#reviewGrid");
          if (grid && grid.scrollIntoView) grid.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          toast("등록을 확인하지 못했어요. 새로고침해 보시고, 계속 안 보이면 문자로 보내 주세요.", 5200);
        }
      } finally {
        btn.disabled = false;
        btn.textContent = original;
      }
    });

    // 저장소 모드에서 문자로도 접수할 수 있는 보조 버튼
    const alt = $("#btnReviewSmsAlt");
    if (alt) {
      alt.addEventListener("click", () => {
        const data = collect();
        if (data) sendReviewSms(data.name, data.area, data.stars, data.text);
      });
    }
  }

  /* ------------------------------------------------------ 모바일 메뉴 */
  function wireMenu() {
    const btn = $(".menu-toggle");
    const menu = $("#mobile-menu");
    if (!btn || !menu) return;
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
      menu.hidden = open;
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", () => {
      btn.setAttribute("aria-expanded", "false");
      menu.hidden = true;
    }));
  }

  /* ------------------------------------------------------- 견적 신청 */
  const form = $("#estimateForm");
  const fields = { name: $("#f-name"), phone: $("#f-phone"), area: $("#f-area"), size: $("#f-size"), use: $("#f-use"), date: $("#f-date"), message: $("#f-message"), agree: $("#f-agree") };

  function setError(name, msg) {
    const row = fields[name] ? fields[name].closest(".form-row") : null;
    const holder = $('[data-error-for="' + name + '"]');
    if (row) row.classList.toggle("is-invalid", !!msg);
    if (holder) holder.textContent = msg || "";
  }

  function normalizePhone(v) {
    return String(v || "").replace(/[^0-9]/g, "");
  }

  function validate() {
    let ok = true;
    const firstBad = [];

    // 이름
    const name = fields.name.value.trim();
    if (name.length < 2) { setError("name", "이름을 2자 이상 입력해 주세요."); firstBad.push(fields.name); ok = false; }
    else setError("name", "");

    // 연락처
    const digits = normalizePhone(fields.phone.value);
    if (!/^0\d{8,10}$/.test(digits)) { setError("phone", "연락처를 정확히 입력해 주세요. (예: 010-1234-5678)"); firstBad.push(fields.phone); ok = false; }
    else setError("phone", "");

    // 지역
    if (!fields.area.value) { setError("area", "지역을 선택해 주세요."); firstBad.push(fields.area); ok = false; }
    else setError("area", "");

    // 평수 (선택)
    if (fields.size.value) {
      const n = Number(fields.size.value);
      if (!(n > 0 && n <= 5000)) { setError("size", "평수는 1 ~ 5000 사이로 입력해 주세요."); firstBad.push(fields.size); ok = false; }
      else setError("size", "");
    } else setError("size", "");

    // 용도
    if (!fields.use.value) { setError("use", "용도를 선택해 주세요."); firstBad.push(fields.use); ok = false; }
    else setError("use", "");

    // 희망일 (선택, 오늘 이전 불가)
    if (fields.date.value) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const picked = new Date(fields.date.value + "T00:00:00");
      if (picked < today) { setError("date", "오늘 이후 날짜를 선택해 주세요."); firstBad.push(fields.date); ok = false; }
      else setError("date", "");
    } else setError("date", "");

    // 동의
    if (!fields.agree.checked) { setError("agree", "개인정보 수집·이용에 동의해 주세요."); firstBad.push(fields.agree); ok = false; }
    else setError("agree", "");

    if (!ok && firstBad.length) {
      firstBad[0].focus({ preventScroll: false });
      firstBad[0].scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return ok;
  }

  function prettyDate(v) {
    if (!v) return "";
    const [y, m, d] = v.split("-");
    return y + "년 " + Number(m) + "월 " + Number(d) + "일";
  }

  function buildPayload() {
    return {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      area: fields.area.value,
      size: fields.size.value ? fields.size.value + "평" : "",
      use: fields.use.value,
      date: fields.date.value,
      dateLabel: prettyDate(fields.date.value),
      message: fields.message.value.trim(),
      agreePrivacy: fields.agree.checked,
      pageUrl: location.href,
      submittedAt: new Date().toISOString()
    };
  }

  function buildMessage(p) {
    let s = "[시스템에어컨 견적 신청]\n";
    s += "이름: " + p.name + "\n";
    s += "연락처: " + p.phone + "\n";
    s += "지역: " + p.area + "\n";
    if (p.size) s += "평수: " + p.size + "\n";
    s += "용도: " + p.use + "\n";
    if (p.dateLabel) s += "희망 시공일: " + p.dateLabel + "\n";
    if (p.message) s += "문의: " + p.message + "\n";
    s += "\n(" + (C.brand || "홈페이지") + " 견적 신청)";
    return s;
  }

  function updatePreview() {
    const pre = $("#previewText");
    if (!pre) return;
    if (!fields.name.value && !fields.phone.value && !fields.area.value && !fields.use.value) {
      pre.textContent = "이름, 연락처, 지역, 용도를 입력하면 문자가 완성됩니다.";
      return;
    }
    pre.textContent = buildMessage(buildPayload());
  }

  /* --------------------------------------------------------------------
     접수 어댑터
     - formMode: "client"  → 문자/카카오톡/전화로 바로 연결 (현재 기본값)
     - formMode: "server"  → enquiryEndpoint 로 JSON POST (서버 접수 폼)
     서버형으로 바꿀 때는 config.js 에서 formMode 와 endpoint 만 채우면 됩니다.
     -------------------------------------------------------------------- */
  async function submitEnquiry(payload) {
    if (C.formMode === "server" && C.enquiryEndpoint) {
      const res = await fetch(C.enquiryEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("서버 접수 실패 (" + res.status + ")");
      return { mode: "server" };
    }
    // 클라이언트 접수: 문자 앱으로 넘김
    const body = buildMessage(payload);
    // 문자는 항상 업체(대표) 번호로 보냅니다.
    const digits = normalizePhone(C.phone);
    if (!digits || isPlaceholderPhone()) {
      toast("대표 전화번호가 아직 등록되지 않았습니다. 전화 상담을 이용해 주세요.", 4200);
      return { mode: "client", handled: true };
    }
    const smsLink = "sms:" + digits + "?&body=" + encodeURIComponent(body);

    // iOS·안드로이드는 탭(사용자 동작) 안에서 바로 이동해야 문자 앱이 열립니다.
    // 그래서 복사보다 이동을 먼저, 동기로 실행합니다.
    window.location.href = smsLink;

    if (!isMobile()) {
      // 문자 앱이 없는 환경(PC)에서는 내용을 복사해 둡니다.
      copyText(body).then(function (ok) {
        toast(ok ? "문자 내용을 복사했습니다. 휴대폰에서 열면 문자 앱으로 바로 연결됩니다."
                 : "휴대폰에서 열면 문자 앱으로 바로 연결됩니다. PC에서는 전화 상담을 이용해 주세요.", 4500);
      });
      return { mode: "client", handled: true, body: body };
    }
    return { mode: "client", handled: false, body: body };
  }

  function wireForm() {
    if (!form) return;

    // 희망 시공일: 오늘 이전은 선택할 수 없게
    if (fields.date) {
      const d = new Date();
      const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      fields.date.min = iso;
    }

    ["input", "change"].forEach((evt) => {
      form.addEventListener(evt, (e) => {
        if (e.target.closest(".form-row") && e.target.name) setError(e.target.name, "");
        updatePreview();
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate()) {
        toast("입력하지 않았거나 잘못된 항목이 있습니다. 표시된 곳을 확인해 주세요.");
        return;
      }
      const payload = buildPayload();
      const btn = $("#btnSms");
      const original = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = "문자를 준비하고 있어요…";
      try {
        const result = await submitEnquiry(payload);
        if (result.mode === "server") {
          toast("견적 신청이 접수되었습니다. 곧 연락드리겠습니다.", 4200);
          form.reset();
          updatePreview();
        } else if (!result.handled) {
          toast("문자 앱이 열립니다. 내용을 확인하고 '보내기'만 눌러 주세요.", 4200);
        }
      } catch (err) {
        toast("접수 중 문제가 생겼습니다. 전화로 연락 주시면 바로 도와드리겠습니다.", 4200);
      } finally {
        btn.disabled = false;
        btn.innerHTML = original;
      }
    });

    // 카카오톡
    const kakao = $("#btnKakao");
    if (kakao) {
      kakao.addEventListener("click", async () => {
        const channel = C.kakaoChannel;
        const hasContent = fields.name.value || fields.phone.value || fields.use.value;
        if (hasContent) {
          await copyText(buildMessage(buildPayload()));
          toast("상담 내용을 복사했습니다. 카카오톡 채널 채팅창에 붙여넣어 주세요.", 4200);
        }
        if (!channel) {
          toast("카카오톡 채널 주소를 준비 중입니다. 전화 상담을 이용해 주세요.", 4200);
          return;
        }
        window.open(channel, "_blank", "noopener,noreferrer");
      });
    }

    // 전화 버튼: 자리표시 번호면 안내 (bindInfo 에서 처리됨)
    updatePreview();
  }

  /* ------------------------------------------------------------ 시작 */
  document.addEventListener("DOMContentLoaded", function () {
    bindInfo();
    renderSnsRow();
    renderWorks();
    wireFilters();
    wireLightbox();
    applyReviewModeText();
    renderReviews();
    loadCloudReviews();
    wireMenu();
    wireForm();
    wireShare();
    wireInstall();
    wireReviewForm();
    registerSW();
  });
})();
