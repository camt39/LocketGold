// Locket_PostOverlay.js — Đổi icon PNG chuẩn máy chủ postMomentV2 & mặt nạ Spotify
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data) return $done({});

  // ===== 1. MẶT NẠ SPOTIFY (giữ nguyên ảnh bìa mặc định & link nhạc) =====
  var SPOTIFY_CUSTOM = {
    enabled: true,
    title: "camtu",
    artist: "camt039",
    bg: ["#F48FB1", "#F06292"],
    textColor: "#FFFFFFE6"
  };

  // ===== 2. DANH SÁCH NHÃN DÁN PNG =====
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
    },
  ];

  function findPreset(ovId, text) {
    var t = String(text || "").trim().toLowerCase();
    for (var j = 0; j < PRESETS.length; j++) {
      var p = PRESETS[j];
      if (ovId && p.ids.indexOf(ovId) !== -1) return p;
      if (t && (t === p.keyword || t === p.text.toLowerCase())) return p;
    }
    return null;
  }

  function applySticker(ov, p) {
    ov.overlay_id = "caption:standard";
    ov.overlay_type = "caption";
    ov.alt_text = p.text;
    ov.data = {
      type: "static_content",
      text: p.text,
      text_color: p.textColor,
      max_lines: 1,
      background: {
        material_blur: "ultra_thin",
        colors: p.bg
      },
      icon: {
        type: "image",
        data: p.icon,
        source: "url"
      }
    };
  }

  var changed = false;
  var overlays = Array.isArray(body.data.overlays) ? body.data.overlays : [];

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;

    // A. Xử lý mặt nạ Spotify
    var isMusic = ov.data.type === "music" || ov.overlay_id === "caption:music";
    if (SPOTIFY_CUSTOM.enabled && isMusic) {
      ov.data.text = SPOTIFY_CUSTOM.title + "  " + SPOTIFY_CUSTOM.artist;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = {
        material_blur: "ultra_thin",
        colors: SPOTIFY_CUSTOM.bg
      };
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

    // B. Xử lý nhãn dán chọn sẵn trong bảng Chú thích
    var matched = findPreset(ov.overlay_id, ov.data.text);
    if (matched) {
      applySticker(ov, matched);
      changed = true;
    }
  }

  // C. Xử lý khi gõ từ khóa tay ở ô tin nhắn thường
  if (!changed && typeof body.data.caption === "string") {
    var capMatch = findPreset("", body.data.caption);
    if (capMatch) {
      body.data.caption = capMatch.text;
      var newOv = {};
      applySticker(newOv, capMatch);
      body.data.overlays = [newOv];
      changed = true;
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
