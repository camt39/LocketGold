const url = $request.url || "";
const headers = $request.headers || {};
const ua = headers["User-Agent"] || headers["user-agent"] || "none";
const body = $response.body || "";

if (url.includes("product_entitlement_mapping") || url.includes("offerings")) {
  $notification.post("Moodet Debug", "UA: " + ua, body.slice(0, 600));
}
$done({});
