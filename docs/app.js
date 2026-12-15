/* 数值策划作品集 · 交互层
   1) 页面聚光灯：指针位置写入 --mx/--my（rAF 节流）
   2) 卡片聚光灯：指针位置写入卡片的 --lx/--ly
   3) 移动端导航开合
   4) 截图放大：点图弹层，Esc / 点背景 / 关闭按钮 关闭 */

(function () {
  "use strict";

  var root = document.documentElement;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* 1) 页面级聚光灯 */
  if (finePointer) {
    var raf = 0;
    var lastX = 0;
    var lastY = 0;
    window.addEventListener("pointermove", function (e) {
      lastX = e.clientX;
      lastY = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        root.style.setProperty("--mx", lastX + "px");
        root.style.setProperty("--my", lastY + "px");
      });
    }, { passive: true });
  }

  /* 2) 卡片级聚光灯 */
  var spots = document.querySelectorAll(".spot");
  for (var i = 0; i < spots.length; i++) {
    (function (card) {
      card.addEventListener("pointermove", function (e) {
        if (!finePointer) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty("--lx", (e.clientX - r.left) + "px");
        card.style.setProperty("--ly", (e.clientY - r.top) + "px");
      }, { passive: true });
    })(spots[i]);
  }

  /* 3) 移动端导航 */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    var links = document.getElementById("nav-links");
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "关闭" : "菜单";
    });
    if (links) {
      links.addEventListener("click", function (e) {
        if (e.target && e.target.tagName === "A") {
          document.body.classList.remove("nav-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.textContent = "菜单";
        }
      });
    }
  }

  /* 4) 截图放大 */
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lbImg = document.getElementById("lightbox-img");
    var lbClose = document.getElementById("lightbox-close");
    var lastFocus = null;

    function openLightbox(src, alt) {
      lastFocus = document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || "";
      lightbox.hidden = false;
      document.body.classList.add("lb-open");
      if (lbClose) lbClose.focus();
    }
    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove("lb-open");
      lbImg.src = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    var btns = document.querySelectorAll(".shot-btn");
    for (var j = 0; j < btns.length; j++) {
      btns[j].addEventListener("click", function () {
        var img = this.querySelector("img");
        if (img) openLightbox(img.getAttribute("src"), img.getAttribute("alt"));
      });
    }
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }
})();
