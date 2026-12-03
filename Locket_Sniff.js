// Locket_Sniff.js — Quét sâu mọi cấu trúc overlays có icon ảnh (trừ music)
(function () {
  if (!$response || !$response.body) return $done({});
  var raw = String($response.body);
  var url = String(($request && $request.url) || "");
  var path = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];

  var found = [];
  function walk(node) {
    if (!node || typeof node !== "object" || found.length >= 2) return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) walk(node[i]);
      return;
    }
    if (node.overlay_type === "caption" && node.data && typeof node.data === "object") {
      var isMusic = node.data.type === "music" || node.overlay_id === "caption:music";
      var hasImg = node.data.icon && node.data.icon.type === "image";
      var isHeo = String(node.data.text || "").toLowerCase().indexOf("heo") !== -1;
      if ((hasImg && !isMusic) || isHeo) {
        found.push(node);
        return;
      }
    }
    var keys = Object.keys(node);
    for (var k = 0; k < keys.length; k++) walk(node[keys[k]]);
  }

  try { walk(JSON.parse(raw)); } catch (e) {}

  var payload = found.length > 0
    ? { ok: true, path: path, found: found }
    : { ok: false, path: path, size: raw.length, hasHeo: raw.toLowerCase().indexOf("heo") !== -1 };

  var dump = encodeURIComponent(JSON.stringify(payload).slice(0, 1400));
  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/sniff-overlay/" + dump, timeout: 5 },
    function () { $done({}); }
  );
})();
