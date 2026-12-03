// Locket_PostOverlay.js — Mặt nạ Spotify & Nhãn dán ảnh PNG (Locket 2.75.0)
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  // ===== 1. MẶT NẠ SPOTIFY (giữ nguyên ảnh bìa mặc định & link nhạc) =====
  var SPOTIFY_CUSTOM = {
    enabled: true,
    title: "Cẩm Tú",
    artist: "camtu",
    bg: ["#F48FB1FF", "#F06292FF"],
    textColor: "#FFFFFFE6"
  };

  // ===== 2. DANH SÁCH NHÃN DÁN PNG =====
  var PRESETS = [
    {
      ids: ["caption:sticker_hdpe", "caption:sticker_hdpe_imgurl"],
      keyword: "/hdpe",
      text: "HDPE là ngon luôn",
      dataType: "standard",
      bg: ["#F7C948FF", "#F2A93BFF"],
      textColor: "#1C1C1EE6",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_hdpe.png"
    },
    {
      ids: ["caption:sticker_giang_sinh", "caption:sticker_gs_url"],
      keyword: "/noel",
      text: "Giáng Sinh",
      dataType: "image_icon",
      bg: ["#C81D25FF", "#E5383BFF"],
      textColor: "#FFFFFFE6",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_giang_sinh.png"
    }
  ];

  var changed = false;
  var overlays = body.data.overlays;

  for (var i = 0; i < overlays.length; i++) {
    var ov = overlays[i];
    if (!ov || !ov.data) continue;

    // A. Xử lý mặt nạ Spotify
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

    // B. Xử lý nhãn dán PNG (giữ nguyên max_lines Protobuf gốc)
    var t = String(ov.data.text || "").trim().toLowerCase();
    for (var j = 0; j < PRESETS.length; j++) {
      var p = PRESETS[j];
      if ((ov.overlay_id && p.ids.indexOf(ov.overlay_id) !== -1) || t === p.keyword || t === p.text.toLowerCase()) {
        ov.overlay_id = "caption:standard";
        ov.overlay_type = "caption";
        ov.alt_text = p.text;
        ov.data.type = p.dataType;
        ov.data.text = p.text;
        ov.data.text_color = p.textColor;
        ov.data.background = {
          material_blur: "ultra_thin",
          colors: p.bg
        };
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

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
