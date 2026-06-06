/** Push AdSense only for slots that have layout width (avoids availableWidth=0). */
export function pushVisibleAdsenseSlots(root) {
  if (typeof window === "undefined") {
    return;
  }

  const scope = root && typeof root.querySelectorAll === "function" ? root : document;
  const slots = scope.querySelectorAll("ins.adsbygoogle");

  slots.forEach((slot) => {
    if (slot.getAttribute("data-adsbygoogle-status")) {
      return;
    }

    const container = slot.closest(".ad-banner, .ad-placeholder, .native-ad, .modal-ad") || slot.parentElement;
    const width = slot.offsetWidth || container?.offsetWidth || 0;

    if (width < 1) {
      return;
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate or race errors from adsbygoogle
    }
  });
}
