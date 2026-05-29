/* ============================================================
   QUIZ — script.js
   ============================================================ */
(function () {
  "use strict";

  /* ── 1. Slider ── */
  var track   = document.getElementById("cases-track");
  var dotsWrap= document.getElementById("cases-dots");
  var counter = document.getElementById("cases-counter");
  var prevBtn = document.getElementById("cases-prev");
  var nextBtn = document.getElementById("cases-next");

  var cards   = track ? Array.from(track.children) : [];
  var total   = cards.length;
  var cur     = 0;

  // Build dots
  cards.forEach(function (_, i) {
    var btn = document.createElement("button");
    btn.className  = "cases__dot" + (i === 0 ? " on" : "");
    btn.type       = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-label", "Кейс " + (i + 1));
    btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
    btn.dataset.i  = i;
    btn.addEventListener("click", function () { go(Number(btn.dataset.i)); });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { go(cur + 1); focusDot(cur); }
      if (e.key === "ArrowLeft")  { go(cur - 1); focusDot(cur); }
    });
    dotsWrap.appendChild(btn);
  });

  var dots = dotsWrap ? Array.from(dotsWrap.children) : [];

  function focusDot(i) {
    if (dots[i]) dots[i].focus();
  }

  function go(n) {
    cur = Math.max(0, Math.min(total - 1, n));
    track.style.transform = "translateX(-" + cur * 100 + "%)";
    dots.forEach(function (d, i) {
      d.classList.toggle("on", i === cur);
      d.setAttribute("aria-selected", String(i === cur));
    });
    counter.textContent = (cur + 1) + " / " + total;
    prevBtn.disabled = cur === 0;
    nextBtn.disabled = cur === total - 1;
  }

  if (prevBtn) prevBtn.addEventListener("click", function () { go(cur - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { go(cur + 1); });

  // Touch swipe
  if (track) {
    var tx = 0;
    track.parentElement.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
    track.parentElement.addEventListener("touchend",   function (e) {
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 44) go(dx < 0 ? cur + 1 : cur - 1);
    }, { passive: true });
  }

  go(0);


  /* ── 2. Form ── */
  var form    = document.getElementById("quiz-form");
  var inp     = document.getElementById("contact");
  var errEl   = document.getElementById("contact-err");
  var btn     = form ? form.querySelector(".quiz-btn") : null;

  function validate() {
    var v = inp.value.trim();
    if (!v)                                        return err("Укажите Telegram или телефон");
    if (!/^@[\w]{3,}$/.test(v) && !/^[\+]?[\d\s\-(]{7,16}$/.test(v))
                                                   return err("Введите @username или +7 999 …");
    return ok();
  }

  function err(msg) {
    inp.classList.add("is-err");
    if (errEl) errEl.textContent = msg;
    return false;
  }
  function ok() {
    inp.classList.remove("is-err");
    if (errEl) errEl.textContent = "";
    return true;
  }

  if (inp) inp.addEventListener("input", function () { if (inp.classList.contains("is-err")) validate(); });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) { inp.focus(); return; }

      // ← Здесь подключи свой webhook / Telegram Bot API
      var data = {
        niche:   (form.elements.niche  || {}).value  || "",
        goal:    (form.elements.goal   || {}).value  || "",
        budget:  (form.elements.budget || {}).value  || "",
        contact: inp.value.trim()
      };
      console.log("Quiz submit:", data);

      // Feedback
      var orig = btn.innerHTML;
      btn.innerHTML = '<i class="ti ti-check"></i><span>Отправлено! Скоро свяжемся</span>';
      btn.disabled  = true;
      btn.classList.add("is-sent");

      setTimeout(function () {
        btn.innerHTML = orig;
        btn.disabled  = false;
        btn.classList.remove("is-sent");
      }, 4000);
    });
  }

})();
