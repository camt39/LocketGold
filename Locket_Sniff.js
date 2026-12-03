// Locket_Sniff.js (v3) — Xóa sync_token & soi cấu trúc caption nhãn dán
(function () {
  var BASE = "https://camtu-photobooth.nlctu9305.workers.dev";

  // 1. Luồng Request: xóa mã đồng bộ cũ để ép server trả lại loạt bài gần nhất
  if (typeof $response === "undefined") {
    if (!$request || !$request.body) return $done({});
    try {
      var req = JSON.parse($request.body);
      var beforeReq = JSON.stringify(req.data || {}).slice(0, 500);
      if (req && req.data) {
        delete req.data.sync_token;
        delete req.data.last_fetch;
        delete req.data.page_token;
        var outBody = JSON.stringify(req);
        $httpClient.get(
          { url: BASE + "/sniff-req/v3_" + encodeURIComponent(beforeReq), timeout: 5 },
          function () { $done({ body: outBody }); }
        );
        return;
      }
    } catch (e) {}
    return $done({});
  }

  // 2. Luồng Response: tìm bài "heo" hoặc caption có icon ảnh (trừ music)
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
    ? { v: 3, ok: true, size: raw.length, found: found }
    : { v: 3, ok: false, size: raw.length, hasHeo: raw.toLowerCase().indexOf("heo") !== -1 };

  $httpClient.get(
    { url: BASE + "/sniff-overlay/" + encodeURIComponent(JSON.stringify(payload).slice(0, 1400)), timeout: 5 },
    function () { $done({}); }
  );
})();
