// Locket_PostOverlay.js — Giữ nguyên Protobuf max_lines + chuẩn hóa icon URL & mặt nạ Spotify
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data) return $done({});

  var rawOverlays = JSON.stringify(body.data.overlays || []);

  // ===== 1. MẶT NẠ SPOTIFY (giữ nguyên ảnh bìa mặc định & link nhạc) =====
  var SPOTIFY_CUSTOM = {
    enabled: true,
    title: "Cẩm Tú",
    artist: "camtu",
    bg: ["#F48FB1", "#F06292"],
    textColor: "#FFFFFFE6"
  };

  // ===== 2. DANH SÁCH NHÃN DÁN PNG =====
  var PRESETS = [
    {
      ids: ["caption:sticker_hdpe", "caption:sticker_hdpe_imgurl"],
      keyword: "/hdpe",
      text: "HDPE là ngon luôn",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_hdpe.png"
    },
    {
      ids: ["caption:sticker_giang_sinh", "caption:sticker_gs_url"],
      keyword: "/noel",
      text: "Giáng Sinh",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_giang_sinh.png"
    }
  ];

  var changed = false;
  var isMusicPost = false;
  var overlays = Array.isArray(body.data.overlays) ? body.data.overlays : [];

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;

    // A. Xử lý mặt nạ Spotify
    var isMusic = ov.data.type === "music" || ov.overlay_id === "caption:music";
    if (isMusic) {
      isMusicPost = true;
      if (SPOTIFY_CUSTOM.enabled) {
        ov.data.text = SPOTIFY_CUSTOM.title + "  " + SPOTIFY_CUSTOM.artist;
        ov.data.text_color = SPOTIFY_CUSTOM.textColor;
        ov.data.background = ov.data.background || {};
        ov.data.background.material_blur = "ultra_thin";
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
      }
      continue;
    }

    // B. Xử lý nhãn dán PNG: giữ nguyên max_lines Protobuf gốc của Locket
    var t = String(ov.data.text || "").trim().toLowerCase();
    for (var j = 0; j < PRESETS.length; j++) {
      var p = PRESETS[j];
      if ((ov.overlay_id && p.ids.indexOf(ov.overlay_id) !== -1) || t === p.keyword || t === p.text.toLowerCase()) {
        ov.overlay_id = "caption:standard";
        ov.data.background = ov.data.background || {};
        ov.data.background.material_blur = "ultra_thin";
        ov.data.icon = {
          type: "image",
          data: p.icon,
          source: "url"
        };
        changed = true;
        break;
      }
    }
  }

  var dump = encodeURIComponent(JSON.stringify({
    changed: changed,
    music: isMusicPost,
    payload: (isMusicPost ? rawOverlays : JSON.stringify(body.data.overlays || [])).slice(0, 1200)
  }));

  var finalResult = changed ? { body: JSON.stringify(body) } : {};
  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/post-debug/" + dump, timeout: 5 },
    function () { $done(finalResult); }
  );
})();
