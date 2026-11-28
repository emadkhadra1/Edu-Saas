from werkzeug.exceptions import Forbidden

from odoo import http
from odoo.http import request

GATE_HTML = """<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>بوابة الدخول — EduSaaS</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin:0; min-height:100vh; display:flex; flex-direction:column; align-items:center;
         justify-content:center; gap:18px; padding:20px; font-family: Tahoma, Arial, sans-serif;
         background:#111827; color:#f9fafb; transition: background .2s; }
  body.allowed { background:#065f46; } body.duplicate { background:#92400e; }
  body.blocked { background:#991b1b; } body.unknown { background:#374151; }
  h1 { margin:0; font-size:22px; font-weight:600; }
  #code { width:min(480px,92vw); font-size:26px; text-align:center; padding:14px; border-radius:12px;
          border:2px solid #6b7280; background:#1f2937; color:#fff; direction:ltr; }
  #card { display:none; width:min(480px,92vw); background:rgba(0,0,0,.28); border-radius:16px;
          padding:22px; text-align:center; }
  #photo { width:128px; height:128px; border-radius:50%; object-fit:cover; background:#4b5563; }
  #name { font-size:30px; margin:10px 0 4px; } #grade { opacity:.85; font-size:18px; }
  #msg { font-size:24px; margin-top:12px; font-weight:700; }
  #warn { margin-top:8px; font-size:17px; color:#fde68a; }
  button { font-size:16px; padding:10px 16px; border-radius:10px; border:0; background:#2563eb; color:#fff; cursor:pointer; }
  video { width:min(480px,92vw); border-radius:12px; display:none; }
</style>
</head>
<body>
  <h1>بوابة دخول السنتر — امسح كارت الطالب</h1>
  <input id="code" type="text" inputmode="none" autocomplete="off" autofocus
         placeholder="الباركود يظهر هنا عند المسح">
  <div id="card">
    <img id="photo" alt="">
    <div id="name"></div><div id="grade"></div>
    <div id="msg"></div><div id="warn"></div>
  </div>
  <button id="camBtn" style="display:none">تشغيل الكاميرا</button>
  <video id="video" playsinline muted></video>
<script>
(function () {
  var CSRF = "__CSRF__";
  var code = document.getElementById("code"), card = document.getElementById("card");
  var timer = null, busy = false, lastCam = {v: "", t: 0};

  function beep(ok) {
    try {
      var C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator();
      o.frequency.value = ok ? 880 : 220; o.connect(c.destination); o.start();
      setTimeout(function () { o.stop(); c.close(); }, ok ? 150 : 450);
    } catch (e) {}
  }
  function show(r) {
    document.body.className = r.status || "unknown";
    card.style.display = "block";
    var ph = document.getElementById("photo");
    ph.style.display = r.photo ? "inline-block" : "none";
    if (r.photo) { ph.src = r.photo; }
    document.getElementById("name").textContent = r.student || "";
    document.getElementById("grade").textContent = r.grade || "";
    document.getElementById("msg").textContent = r.message || "";
    document.getElementById("warn").textContent = (r.warnings || []).join(" • ");
    beep(r.status === "allowed");
    clearTimeout(timer);
    timer = setTimeout(function () { document.body.className = ""; card.style.display = "none"; }, 4000);
  }
  function send(value) {
    value = (value || "").trim();
    if (!value || busy) { return; }
    busy = true;
    var fd = new FormData();
    fd.append("barcode", value); fd.append("csrf_token", CSRF);
    fetch("/edusaas/gate/scan", {method: "POST", body: fd, credentials: "same-origin"})
      .then(function (res) { return res.json(); })
      .then(show)
      .catch(function () { show({status: "unknown", message: "تعذّر الاتصال بالخادم"}); })
      .then(function () { busy = false; code.value = ""; code.focus(); });
  }
  code.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); send(code.value); } });
  document.addEventListener("click", function (e) { if (e.target.tagName !== "BUTTON") { code.focus(); } });

  if ("BarcodeDetector" in window && navigator.mediaDevices) {
    var btn = document.getElementById("camBtn"), video = document.getElementById("video");
    btn.style.display = "inline-block";
    btn.onclick = function () {
      navigator.mediaDevices.getUserMedia({video: {facingMode: "environment"}}).then(function (s) {
        video.srcObject = s; video.style.display = "block"; video.play(); btn.style.display = "none";
        var det = new BarcodeDetector({formats: ["code_128"]});
        setInterval(function () {
          det.detect(video).then(function (codes) {
            if (!codes.length) { return; }
            var v = codes[0].rawValue, now = Date.now();
            if (v === lastCam.v && now - lastCam.t < 3000) { return; }
            lastCam = {v: v, t: now}; send(v);
          }).catch(function () {});
        }, 300);
      }).catch(function () { alert("لم يتم السماح بالكاميرا"); });
    };
  }
})();
</script>
</body>
</html>
"""


class EdusaasGate(http.Controller):
    def _has_access(self):
        return request.env.user.has_group("edusaas.group_edusaas_user")

    @http.route("/edusaas/gate", type="http", auth="user", methods=["GET"])
    def gate(self, **kw):
        if not self._has_access():
            raise Forbidden()
        html = GATE_HTML.replace("__CSRF__", request.csrf_token())
        return request.make_response(
            html,
            headers=[
                ("Content-Type", "text/html; charset=utf-8"),
                ("Cache-Control", "no-store"),
            ],
        )

    @http.route(
        "/edusaas/gate/scan",
        type="http",
        auth="user",
        methods=["POST"],
        csrf=True,
    )
    def scan(self, barcode=None, **kw):
        if not self._has_access():
            raise Forbidden()
        result = request.env["edusaas.attendance"].scan(barcode)
        return request.make_json_response(result)
