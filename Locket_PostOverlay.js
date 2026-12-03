// Locket_PostOverlay.js — Gắn nhãn dán ảnh PNG & Đổi mặt nạ Spotify (postMomentV2)
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }
  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  // ===== 1. CẤU HÌNH MẶT NẠ SPOTIFY =====
  // Chọn bài nhạc thật trong Locket -> bấm gửi là tự đổi sang thông tin dưới đây
  // (vẫn giữ nguyên nhạc nghe thử & link mở sang Spotify)
  var SPOTIFY_CUSTOM = {
    enabled: true, // Đổi thành false khi muốn đăng tên bài hát Spotify thật
    title: "Cẩm Tú", // Chữ đậm (thay tên bài hát)
    artist: "camtu", // Chữ mờ bên cạnh (thay tên ca sĩ / ID)
    image: "", // Để trống = giữ nguyên ảnh bìa mặc định của bài hát
    bg: ["#F48FB1", "#F06292"], // Nền hồng gradient (đổi mã màu tùy ý)
    textColor: "#FFFFFFE6"
  };

  // ===== 2. CẤU HÌNH NHÃN DÁN (GÕ TỪ KHÓA VÀO Ô TIN NHẮN) =====
(function () {
  if (!$request || !$request.body) return $done({});
  var body;
  try { body = JSON.parse($request.body); } catch (e) { return $done({}); }

  if (!body || !body.data || !Array.isArray(body.data.overlays)) return $done({});

  // Gõ đúng từ khóa (cột trái) vào ô tin nhắn lúc chụp để đổi sang nhãn dán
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
    if (!ov || !ov.data || typeof ov.data.text !== "string") continue;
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

  if (!changed) return $done({});
  $done({ body: JSON.stringify(body) });
})();
