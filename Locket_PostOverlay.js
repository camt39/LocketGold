// Locket_PostOverlay.js — Mặt nạ Spotify & Test tên miền firebasestorage cho nhãn dán
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  // ===== 1. MẶT NẠ SPOTIFY =====
  var SPOTIFY_CUSTOM = {
    enabled: true,
    title: "Cẩm Tú",
    artist: "camtu",
    bg: ["#F48FB1FF", "#F06292FF"],
    textColor: "#FFFFFFE6"
  };

  // ===== 2. NHÃN DÁN =====
  var PRESETS = [
    {
      ids: ["caption:sticker_hdpe", "caption:sticker_hdpe_imgurl"],
      keyword: "/hdpe",
      text: "HDPE là ngon luôn",
      outId: "caption:hdpe_camtu",
      bg: ["#F7C948", "#F2A93B"],
      textColor: "#1C1C1EE6",
      icon: "USE_UPLOADED_PHOTO" // Lấy tạm link firebasestorage của chính ảnh vừa chụp để test
    },
    {
      ids: ["caption:sticker_giang_sinh", "caption:sticker_gs_url"],
      keyword: "/noel",
      text: "Giáng Sinh",
      outId: "caption:noel_camtu",
      bg: ["#C81D25", "#E5383B"],
      textColor: "#FFFFFFE6",
      icon: "https://i.scdn.co/image/ab67616d00001e02ff9ca10b55ce82ae553c8228"
    }
  ];

  var changed = false;
  var overlays = body.data.overlays;
  var uploadedUrl = body.data.thumbnail_url || body.data.image_url || "";

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;

    // A. Mặt nạ Spotify
    var isMusic = ov.data.type === "music" || ov.overlay_id === "caption:music";
    if (SPOTIFY_CUSTOM.enabled && isMusic) {
      var label = SPOTIFY_CUSTOM.title + " - " + SPOTIFY_CUSTOM.artist;
      ov.alt_text = label;
      ov.data.text = label;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = {
        material_blur: "ultra_thin",
        colors: SPOTIFY_CUSTOM.bg
      };
      var pl = ov.data.payload;
      if (pl && typeof pl === "object") {
        pl.song_title = SPOTIFY_CUSTOM.title;
        pl.artist = SPOTIFY_CUSTOM.artist;
      }
      changed = true;
      continue;
    }

    // B. Nhãn dán PNG
    var t = String(ov.data.text || "").trim().toLowerCase();
    for (var j = 0; j < PRESETS.length; j++) {
      var p = PRESETS[j];
      if ((ov.overlay_id && p.ids.indexOf(ov.overlay_id) !== -1) || t === p.keyword || t === p.text.toLowerCase()) {
        var finalIcon = (p.icon === "USE_UPLOADED_PHOTO" && uploadedUrl) ? uploadedUrl : p.icon;
        ov.overlay_id = p.outId;
        ov.overlay_type = "caption";
        ov.alt_text = p.text;
        ov.data.type = "static_content";
        ov.data.text = p.text;
        ov.data.text_color = p.textColor;
        ov.data.background = { colors: p.bg };
        ov.data.icon = {
          type: "image",
          data: finalIcon,
          source: "url"
        };
        changed = true;
        break;
      }
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
