// Locket_Sniff.js — Soi cấu trúc overlays có icon ảnh thật từ máy chủ Locket
(function () {
  if (!$response || !$response.body) return $done({});
  var res;
  try { res = JSON.parse($response.body); } catch (e) { return $done({}); }

  var list = (res && res.result && Array.isArray(res.result.data)) ? res.result.data : [];
  var found = [];

  for (var i = 0; i < list.length; i++) {
    var m = list[i];
    if (!m || !Array.isArray(m.overlays)) continue;
    for (var j = 0; j < m.overlays.length; j++) {
      var ov = m.overlays[j];
      if (!ov || !ov.data) continue;
      var hasImgIcon = ov.data.icon && ov.data.icon.type === "image";
      var isHeo = String(ov.data.text || "").toLowerCase().indexOf("heo") !== -1;
      if ((hasImgIcon && ov.data.type !== "music") || isHeo) {
        found.push(ov);
        if (found.length >= 2) break;
      }
    }
    if (found.length >= 2) break;
  }

  if (found.length === 0) return $done({});

  var dump = encodeURIComponent(JSON.stringify(found).slice(0, 1400));
  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/sniff-overlay/" + dump, timeout: 5 },
    function () { $done({}); }
  );
})();
