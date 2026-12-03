// Locket_PostOverlay.js — Đổi icon PNG cho caption chọn sẵn, gõ tay & mặt nạ Spotify
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data) return $done({});

  // Ghi log cấu trúc thật ra Nhật ký Shadowrocket để kiểm tra nếu chưa đổi
  console.log("[CamTu PostOverlay] URL: " + $request.url);
  console.log("[CamTu PostOverlay] caption=" + JSON.stringify(body.data.caption) + " | overlays=" + JSON.stringify(body.data.overlays));

  // ===== 1. MẶT NẠ SPOTIFY (giữ nguyên ảnh bìa mặc định & link nhạc) =====
  var SPOTIFY_CUSTOM = {
    enabled: true,
    title: "camtu",
    artist: "camt039",
    bg: ["#F48FB1", "#F06292"],
    textColor: "#FFFFFFE6"
  };

  // ===== 2. DANH SÁCH NHÃN DÁN PNG (khớp cả chọn sẵn lẫn gõ từ khóa) =====
  var PRESETS = [
    {
      id: "caption:sticker_hdpe",
      keyword: "/hdpe",
      text: "HDPE là ngon luôn",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_hdpe.png",
      bg: ["#F7C948", "#F2A93B"],
      textColor: "#1C1C1EE6"
    },
    {
      id: "caption:sticker_giang_sinh",
      keyword: "/noel",
      text: "Giáng Sinh",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_giang_sinh.png",
      bg: ["#C81D25", "#E5383B"],
      textColor: "#FFFFFFE6"
    },
  ];

  function findPreset(ovId, text) {
    var t = String(text || "").trim().toLowerCase();
    for (var j = 0; j < PRESETS.length; j++) {
      var p = PRESETS[j];
      if (ovId && ovId === p.id) return p;
      if (t && (t === p.keyword || t === p.text.toLowerCase())) return p;
    }
    return null;
  }

  var changed = false;
  var overlays = Array.isArray(body.data.overlays) ? body.data.overlays : [];

  // A. Kiểm tra các caption chọn sẵn hoặc Spotify nằm trong overlays
  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;

    var isMusic = ov.data.type === "music" || ov.overlay_id === "caption:music";
    if (SPOTIFY_CUSTOM.enabled && isMusic) {
      ov.data.text = SPOTIFY_CUSTOM.title + "  " + SPOTIFY_CUSTOM.artist;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = ov.data.background || {};
      ov.data.background.colors = SPOTIFY_CUSTOM.bg;
      var pl = ov.data.payload;
      if (pl && typeof pl === "object") {
        if (typeof pl.song_title === "string") pl.song_title = SPOTIFY_CUSTOM.title;
        if (typeof pl.title === "string") pl.title = SPOTIFY_CUSTOM.title;
        if (typeof pl.name === "string") pl.name = SPOTIFY_CUSTOM.title;
        if (typeof pl.artist === "string") pl.artist = SPOTIFY_CUSTOM.artist;
        if (typeof pl.artist_name === "string") pl.artist_name = SPOTIFY_CUSTOM.artist;
        if (typeof pl.subtitle === "string") pl.subtitle = SPOTIFY_CUSTOM.artist;
      }
      changed = true;
      continue;
    }

    var matched = findPreset(ov.overlay_id, ov.data.text);
    if (matched) {
      ov.data.type = "static_content";
      ov.data.text = matched.text;
      ov.data.text_color = matched.textColor;
      ov.data.background = ov.data.background || {};
      ov.data.background.colors = matched.bg;
      ov.data.icon = { type: "image", data: matched.icon };
      changed = true;
    }
  }

  // B. Nếu gõ từ khóa tay ở ô tin nhắn thường (body.data.caption)
  if (!changed && typeof body.data.caption === "string") {
    var capMatch = findPreset("", body.data.caption);
    if (capMatch) {
      body.data.caption = capMatch.text;
      body.data.overlays = [{
        overlay_id: capMatch.id,
        overlay_type: "caption",
        data: {
          type: "static_content",
          text: capMatch.text,
          text_color: capMatch.textColor,
          max_lines: 1,
          background: { colors: capMatch.bg },
          icon: { type: "image", data: capMatch.icon }
        }
      }];
      changed = true;
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
