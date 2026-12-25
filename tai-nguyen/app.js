/* Phòng Nghiên Cứu Mở: tìm kiếm toàn site và bộ lọc kho công cụ. Không phụ thuộc thư viện. */
(function () {
  "use strict";
  var goc = document.documentElement.getAttribute("data-goc") || "./";

  function boDau(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  }

  /* ── Tìm kiếm toàn site ── */
  var hop = document.getElementById("hop-tim");
  var o = document.getElementById("o-tim-chung");
  var ds = document.getElementById("ket-qua-tim");
  var rong = document.getElementById("tim-rong");
  var muc = (window.CHI_MUC || []).map(function (m) {
    return { m: m, khoa: boDau(m.t + " " + m.d + " " + (m.k || "")), ten: boDau(m.t) };
  });

  function veKetQua(q) {
    var tu = boDau(q).split(/\s+/).filter(Boolean);
    var kq = muc.filter(function (x) {
      return tu.every(function (t) { return x.khoa.indexOf(t) !== -1; });
    });
    if (tu.length) {
      kq.sort(function (a, b) {
        var da = tu.some(function (t) { return a.ten.indexOf(t) !== -1; }) ? 0 : 1;
        var db = tu.some(function (t) { return b.ten.indexOf(t) !== -1; }) ? 0 : 1;
        return da - db;
      });
    }
    kq = kq.slice(0, tu.length ? 30 : 12);
    ds.textContent = "";
    kq.forEach(function (x) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = /^https?:/.test(x.m.u) ? x.m.u : goc + x.m.u;
      var l = document.createElement("span"); l.className = "loai"; l.textContent = x.m.l;
      var b = document.createElement("b"); b.textContent = x.m.t;
      var d = document.createElement("small"); d.textContent = x.m.d;
      a.appendChild(l); a.appendChild(b); a.appendChild(d);
      li.appendChild(a); ds.appendChild(li);
    });
    rong.hidden = kq.length > 0;
  }

  function moTim() {
    if (!hop || hop.open) return;
    if (typeof hop.showModal === "function") hop.showModal(); else hop.setAttribute("open", "");
    o.value = ""; veKetQua(""); o.focus();
  }
  var nut = document.getElementById("mo-tim");
  if (nut && hop) {
    nut.addEventListener("click", moTim);
    o.addEventListener("input", function () { veKetQua(o.value); });
    hop.addEventListener("click", function (e) { if (e.target === hop) hop.close(); });
    document.addEventListener("keydown", function (e) {
      var dangGo = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ""));
      if (e.key === "/" && !dangGo && !e.metaKey && !e.ctrlKey) { e.preventDefault(); moTim(); }
    });
  }

  /* ── Bộ lọc kho công cụ ── */
  var loc = document.getElementById("loc");
  if (loc) {
    var the = Array.prototype.slice.call(document.querySelectorAll(".cc"));
    var oTim = document.getElementById("o-tim");
    var oBuoc = document.getElementById("o-buoc");
    var oMo = document.getElementById("o-mo");
    var dem = document.getElementById("dem");
    var thamSo = new URLSearchParams(location.search);

    var dt0 = thamSo.get("doi-tuong");
    if (dt0) { var r = document.getElementById("dt-" + dt0); if (r) r.checked = true; }
    if (thamSo.get("buoc")) oBuoc.value = thamSo.get("buoc");
    if (thamSo.get("q")) oTim.value = thamSo.get("q");

    function ap() {
      var dt = (loc.querySelector("input[name=doi-tuong]:checked") || {}).value || "";
      var buoc = oBuoc.value;
      var q = boDau(oTim.value).split(/\s+/).filter(Boolean);
      var n = 0;
      the.forEach(function (li) {
        var hien = true;
        if (dt && (" " + li.getAttribute("data-doi-tuong") + " ").indexOf(" " + dt + " ") === -1) hien = false;
        if (buoc && (" " + li.getAttribute("data-buoc") + " ").indexOf(" " + buoc + " ") === -1) hien = false;
        if (oMo.checked && li.getAttribute("data-trang-thai") !== "cong-khai") hien = false;
        if (q.length) {
          var khoa = boDau(li.textContent);
          if (!q.every(function (t) { return khoa.indexOf(t) !== -1; })) hien = false;
        }
        li.hidden = !hien;
        if (hien) n++;
      });
      dem.textContent = n === the.length
        ? "Đang hiện cả " + n + " công cụ."
        : (n ? "Đang hiện " + n + " trong " + the.length + " công cụ." : "Không có công cụ nào khớp. Bỏ bớt điều kiện lọc để xem lại.");
      var p = new URLSearchParams();
      if (dt) p.set("doi-tuong", dt);
      if (buoc) p.set("buoc", buoc);
      if (oTim.value.trim()) p.set("q", oTim.value.trim());
      var chuoi = p.toString();
      history.replaceState(null, "", location.pathname + (chuoi ? "?" + chuoi : "") + location.hash);
    }
    loc.addEventListener("input", ap);
    loc.addEventListener("change", ap);
    loc.addEventListener("submit", function (e) { e.preventDefault(); });
    ap();
  }
})();

// Mở hoặc gập toàn bộ phần giải thích trong "Việc cần làm"
document.querySelectorAll("[data-mo-het]").forEach(function (nut) {
  nut.addEventListener("click", function () {
    var ds = document.querySelectorAll("details.viec");
    var mo = Array.prototype.some.call(ds, function (d) { return !d.open; });
    ds.forEach(function (d) { d.open = mo; });
    nut.textContent = mo ? "Gập tất cả" : "Mở tất cả";
  });
});
window.addEventListener("beforeprint", function () {
  document.querySelectorAll("details.viec").forEach(function (d) { d.open = true; });
});
