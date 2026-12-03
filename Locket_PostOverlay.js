// Locket_PostOverlay.js — Ghi log postMomentV2 sang Cloudflare Live Log & gắn nhãn dán
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data) return $done({});

  var PRESETS = [
    {
      ids: ["caption:sticker_hdpe", "caption:sticker_hdpe_imgurl"],
      keyword: "/hdpe",
      text: "HDPE là ngon luôn",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_hdpe.png",
      bg: ["#F7C948", "#F2A93B"],
      textColor: "#1C1C1EE6"
    },
    {
      ids: ["caption:sticker_giang_sinh", "caption:sticker_gs_url"],
      keyword: "/noel",
      text: "Giáng Sinh",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_giang_sinh.png",
      bg: ["#C81D25", "#E5383B"],
      textColor: "#FFFFFFE6"
    }
  ];

  var changed = false;
  var overlays = Array.isArray(body.data.overlays) ? body.data.overlays : [];

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;
    var t = String(ov.data.text || "").trim().toLowerCase();
    for (var j = 0; j < PRESETS.length; j++) {
      var p = PRESETS[j];
      if ((ov.overlay_id && p.ids.indexOf(ov.overlay_id) !== -1) || t === p.keyword || t === p.text.toLowerCase()) {
        ov.overlay_id = "caption:standard";
        ov.overlay_type = "caption";
        ov.alt_text = p.text;
        ov.data = {
          type: "static_content",
          text: p.text,
          text_color: p.textColor,
          max_lines: 1,
          background: { material_blur: "ultra_thin", colors: p.bg },
          icon: { type: "image", data: p.icon, source: "url" }
        };
        changed = true;
        break;
      }
    }
  }

  var dump = encodeURIComponent(JSON.stringify({
    changed: changed,
    caption: body.data.caption,
    overlays: body.data.overlays
  }).slice(0, 1400));

  var finalResult = changed ? { body: JSON.stringify(body) } : {};
  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/post-debug/" + dump, timeout: 5 },
    function () { $done(finalResult); }
  );
})();
