"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
// Story Viewer is under maintenance; swap back to HomeViewerSection to restore it.
import HomeMaintenanceDownloader from "@/components/HomeMaintenanceDownloader";

/**
 * Renders HomeViewerSection via a DOM portal.
 *
 * WHY portal: placing HomeViewerSection as a React sibling between two
 * dangerouslySetInnerHTML PageHtml components caused persistent hydration
 * mismatches (null-node position shifting). A portal keeps the React tree
 * clean (just one PageHtml sibling) while still placing the viewer in the
 * correct visual position in the DOM.
 *
 * The container is created post-hydration and inserted after #resultsSection.
 * setState-in-effect is suppressed because this is a deliberate client-only
 * mount — the canonical React pattern for deferred rendering.
 */
export default function HomeViewerWrapper({ locale }) {
   
  const [container, setContainer] = useState(null);

  useEffect(() => {
    const div = document.createElement("div");
    div.id = "home-viewer-root";

    const anchor =
      document.getElementById("resultsSection") ||
      document.querySelector(".how-to-section") ||
      document.body;

    if (anchor.parentNode) {
      anchor.parentNode.insertBefore(div, anchor.nextSibling);
    } else {
      document.body.appendChild(div);
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContainer(div);

    return () => {
      div.remove();
       
      setContainer(null);
    };
  }, []);

  if (!container) return null;
  return createPortal(<HomeMaintenanceDownloader locale={locale} />, container);
}
