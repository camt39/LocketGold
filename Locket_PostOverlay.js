// Locket_PostOverlay.js — Gắn nhãn dán ảnh PNG & Đổi mặt nạ Spotify (postMomentV2)
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  // ===== 1. CẤU HÌNH MẶT NẠ SPOTIFY =====
  var SPOTIFY_CUSTOM = {
    enabled: true, // Đổi thành false khi muốn đăng tên bài hát Spotify thật
    title: "camtu", // Chữ đậm (thay tên bài hát)
    artist: "camt039", // Chữ mờ bên cạnh (thay tên ca sĩ / ID)
    image: "", // Để trống = giữ nguyên ảnh bìa mặc định của bài hát
    bg: ["#F48FB1", "#F06292"], // Nền hồng gradient (đổi mã màu tùy ý)
    textColor: "#FFFFFFE6"
  };

  // ===== 2. CẤU HÌNH NHÃN DÁN (GÕ TỪ KHÓA VÀO Ô TIN NHẮN) =====
  var PRESETS = {
    "/hdpe": {
      text: "HDPE là ngon luôn",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_hdpe.png",
      bg: ["#F7C948", "#F2A93B"],
      textColor: "#1C1C1EE6"
    },
    "/noel": {
      text: "Giáng Sinh",
      icon: "https://raw.githubusercontent.com/camt39/LocketGold/main/images/icon_giang_sinh.png",
      bg: ["#C81D25", "#E5383B"],
      textColor: "#FFFFFFE6"
    }
  };

  var changed = false;

  for (var i = 0; i < body.data.overlays.length; i++) {
    var ov = body.data.overlays[i];
    if (!ov || !ov.data) continue;

    // A. Xử lý caption Nhạc (Spotify)
    var isMusic =
      ov.data.type === "music" ||
      ov.overlay_id === "caption:music";

    if (SPOTIFY_CUSTOM.enabled && isMusic) {
      ov.data.text = SPOTIFY_CUSTOM.title + "  " + SPOTIFY_CUSTOM.artist;
      ov.data.text_color = SPOTIFY_CUSTOM.textColor;
      ov.data.background = ov.data.background || {};
      ov.data.background.colors = SPOTIFY_CUSTOM.bg;

      if (SPOTIFY_CUSTOM.image) {
        ov.data.icon = { type: "image", data: SPOTIFY_CUSTOM.image };
      }

      // Ghi đè tên bài & ca sĩ trong payload, giữ nguyên ảnh bìa gốc (nếu image trống), preview_url & spotify_url
      var pl = ov.data.payload;
      if (pl && typeof pl === "object") {
        if (typeof pl.song_title === "string") pl.song_title = SPOTIFY_CUSTOM.title;
        if (typeof pl.title === "string") pl.title = SPOTIFY_CUSTOM.title;
        if (typeof pl.name === "string") pl.name = SPOTIFY_CUSTOM.title;
        if (typeof pl.artist === "string") pl.artist = SPOTIFY_CUSTOM.artist;
        if (typeof pl.artist_name === "string") pl.artist_name = SPOTIFY_CUSTOM.artist;
        if (typeof pl.subtitle === "string") pl.subtitle = SPOTIFY_CUSTOM.artist;
        if (SPOTIFY_CUSTOM.image) {
          if (typeof pl.image_url === "string") pl.image_url = SPOTIFY_CUSTOM.image;
          if (typeof pl.artwork_url === "string") pl.artwork_url = SPOTIFY_CUSTOM.image;
          if (typeof pl.album_art_url === "string") pl.album_art_url = SPOTIFY_CUSTOM.image;
        }
      }
      changed = true;
      continue;
    }

    // B. Xử lý nhãn dán ảnh PNG theo từ khóa
    if (typeof ov.data.text === "string") {
      var key = ov.data.text.trim().toLowerCase();
      if (PRESETS[key]) {
        var p = PRESETS[key];
        ov.data.type = "static_content";
        ov.data.text = p.text;
        ov.data.text_color = p.textColor;
        ov.data.background = ov.data.background || {};
        ov.data.background.colors = p.bg;
        ov.data.icon = { type: "image", data: p.icon };
        changed = true;
      }
    }
  }

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
