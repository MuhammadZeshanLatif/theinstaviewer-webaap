"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";

export default function ContactFormHandler() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (!pathname.includes("/contact")) {
      return;
    }

    const form = document.getElementById("contactForm");
    if (!form || form.dataset.bound === "true") {
      return;
    }

    form.dataset.bound = "true";
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      setTimeout(() => {
        const modalEl = document.getElementById("successModal");
        if (modalEl && window.bootstrap?.Modal) {
          const successModal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
          successModal.show();
        }
        form.reset();
      }, 1000);
    });
  }, [pathname]);

  return null;
}
