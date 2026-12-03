// Locket_Sniff.js — Ép tải lại loạt bài gần nhất & soi cấu trúc caption nhãn dán
(function () {
  // 1. Luồng Request: xóa sync_token & last_fetch để ép server trả lại bài cũ gần nhất
  if (typeof $response === "undefined") {
    if (!$request || !$request.body) return $done({});
    try {
      var req = JSON.parse($request.body);
      if (req && req.data) {
        delete req.data.sync_token;
        delete req.data.last_fetch;
        delete req.data.page_token;
        return $done({ body: JSON.stringify(req) });
      }
    } catch (e) {}
    return $done({});
  }

  // 2. Luồng Response: quét bài "heo" hoặc bất kỳ caption nào có icon ảnh (trừ music)
  if (!$response.body) return $done({});
  var raw = String($response.body);
  var found = [];

  function walk(node) {
    if (!node || typeof node !== "object" || found.length >= 2) return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) walk(node[i]);
      return;
    }
    if (node.overlay_type === "caption" && node.data && typeof node.data === "object") {
      var isMusic = node.data.type === "music" || node.overlay_id === "caption:music";
      var iconType = node.data.icon && node.data.icon.type;
      var hasCustomIcon = iconType && iconType !== "emoji" && iconType !== "sf_symbol";
      var isHeo = String(node.data.text || "").toLowerCase().indexOf("heo") !== -1;
      if ((hasCustomIcon && !isMusic) || isHeo) {
        found.push(node);
        return;
      }
    }
    var keys = Object.keys(node);
    for (var k = 0; k < keys.length; k++) walk(node[keys[k]]);
  }

  try { walk(JSON.parse(raw)); } catch (e) {}

  var payload = found.length > 0
    ? { ok: true, size: raw.length, found: found }
    : { ok: false, size: raw.length, hasHeo: raw.toLowerCase().indexOf("heo") !== -1 };

  var dump = encodeURIComponent(JSON.stringify(payload).slice(0, 1400));
  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/sniff-overlay/" + dump, timeout: 5 },
    function () { $done({}); }
  );
})();
