(() => {
  const url = $request.url || "";
  const headers = $request.headers || {};
  const ua = (headers["User-Agent"] || headers["user-agent"] || "").toLowerCase();

  if (ua.includes("moodet") || url.includes("RP917Yr2QPSMUprpcZmgcS8vPF03")) {
    try {
      const data = JSON.parse($response.body || "{}");

      if (url.includes("/offerings") && Array.isArray(data.offerings)) {
        const pids = [];
        for (const off of data.offerings) {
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

      if (url.includes("product_entitlement_mapping") && data.product_entitlement_mapping) {
        $persistentStore.write(JSON.stringify(data.product_entitlement_mapping), "moodet_map");
      }
    } catch (e) {}
  }

  $done({});
})();
