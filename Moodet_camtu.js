// ========= ID ========= //
// Moodet Premium (Standalone - Auto)
// @camtu
// ====================== //

(() => {
  const url = $request.url || "";
  let obj;
  try {
    obj = JSON.parse($response.body || "{}");
  } catch (e) {
    return $done({});
  }

  // 1. Tự động lưu danh sách gói thật từ /offerings
  if (url.includes("/offerings")) {
    if (Array.isArray(obj.offerings)) {
      const pids = [];
      for (const off of obj.offerings) {
        if (Array.isArray(off.packages)) {
          for (const pkg of off.packages) {
            if (pkg.platform_product_identifier && !pids.includes(pkg.platform_product_identifier)) {
              pids.push(pkg.platform_product_identifier);
            }
          }
        }
      }
      if (pids.length > 0) {
        $persistentStore.write(JSON.stringify(pids), "moodet_pids");
      }
    }
    return $done({});
  }

  // 2. Tự động lưu bảng ánh xạ quyền từ /product_entitlement_mapping
  if (url.includes("product_entitlement_mapping")) {
    if (obj.product_entitlement_mapping) {
      $persistentStore.write(JSON.stringify(obj.product_entitlement_mapping), "moodet_map");
    }
    return $done({});
  }

  // 3. Kích hoạt Premium trên /v1/subscribers/...
  const PAST = "2005-03-09T10:10:14Z";
  const FAR_FUTURE = "9999-01-09T10:10:14Z";

  function makeSub(displayName) {
    return {
      auto_resume_date: null,
      display_name: displayName,
      is_sandbox: false,
      ownership_type: "PURCHASED",
      billing_issues_detected_at: null,
      management_url: "https://apps.apple.com/account/subscriptions",
      period_type: "normal",
      price: { amount: 0, currency: "VND" },
      expires_date: FAR_FUTURE,
      grace_period_expires_date: null,
      refunded_at: null,
      unsubscribe_detected_at: null,
      original_purchase_date: PAST,
      purchase_date: PAST,
      store: "app_store",
      store_transaction_id: "2000001108724193"
    };
  }

  function makeEnt(productId) {
    return {
      grace_period_expires_date: null,
      purchase_date: PAST,
      product_identifier: productId,
      expires_date: FAR_FUTURE
    };
  }

  obj.subscriber = obj.subscriber || {};
  obj.subscriber.subscriptions = obj.subscriber.subscriptions || {};
  obj.subscriber.entitlements = obj.subscriber.entitlements || {};

  let savedMap = null;
  let savedPids = [];

  try {
    const rawMap = $persistentStore.read("moodet_map");
    if (rawMap) savedMap = JSON.parse(rawMap);
  } catch (e) {}

  try {
    const rawPids = $persistentStore.read("moodet_pids");
    if (rawPids) savedPids = JSON.parse(rawPids);
  } catch (e) {}

  if (savedMap && Object.keys(savedMap).length > 0) {
    for (const pid of Object.keys(savedMap)) {
      const info = savedMap[pid];
      obj.subscriber.subscriptions[pid] = makeSub(pid);
      if (info && Array.isArray(info.entitlements)) {
        for (const ent of info.entitlements) {
          obj.subscriber.entitlements[ent] = makeEnt(pid);
        }
      }
    }
  } else {
    const pids = savedPids.length > 0 ? savedPids : ["moodet_premium_yearly"];
    const mainPid = pids.find(p => /year|annual|life/i.test(p)) || pids[0];
    for (const pid of pids) {
      obj.subscriber.subscriptions[pid] = makeSub(pid);
    }
    const commonEnts = [
      "premium", "Premium", "pro", "Pro", "plus", "Plus",
      "vip", "VIP", "moodet_premium", "moodet_pro", "unlimited"
    ];
    for (const ent of commonEnts) {
      obj.subscriber.entitlements[ent] = makeEnt(mainPid);
    }
  }

  $done({ body: JSON.stringify(obj) });
})();
