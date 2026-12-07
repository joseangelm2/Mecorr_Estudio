"use client";

import { useEffect } from "react";

export default function MagicalScrollInit() {
  useEffect(() => {
    // Al recargar (F5) se empieza arriba, no donde se quedó el visitante.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, behavior: "instant" });

    const classMap: Record<string, string> = {
      "show-p-y": "active-p-y",
      "show-n-x": "active-n-x",
      "show-p-x": "active-p-x",
      "show-n-y": "active-n-y",
      show: "active",
    };

    const selectors = Object.keys(classMap)
      .map((c) => `.${c}`)
      .join(", ");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            for (const [showClass, activeClass] of Object.entries(classMap)) {
              if (el.classList.contains(showClass)) {
                el.classList.add(activeClass);
                observer.unobserve(el);
                break;
              }
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll(selectors).forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
