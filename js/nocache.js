
// Anti-cache & actualisation automatique Top 30 toutes les 15s
(function(){
  if ("caches" in window) {
    caches.keys().then(ks => ks.forEach(k => caches.delete(k)));
  }
  const origFetch = window.fetch;
  window.fetch = function(input, init) {
    if (typeof input === "string" && (input.includes("macros/s/") || input.includes("scores") || input.includes("top"))) {
      const sep = input.includes("?") ? "&" : "?";
      input = input + sep + "_nocache=" + Date.now();
      init = Object.assign({}, init, { cache: "no-store" });
    }
    return origFetch.call(this, input, init);
  };
  setInterval(() => {
    const btn = document.getElementById("lbBtn") || document.getElementById("tetLbBtn") || document.getElementById("refreshLbBtn");
    const modal = document.getElementById("lbModal") || document.getElementById("tetLbModal");
    if (modal && !modal.classList.contains("hidden") && btn) btn.click();
  }, 15000);
})();
