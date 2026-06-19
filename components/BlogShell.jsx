"use client";

import { useState, useEffect, useCallback } from "react";
import BlogIndexBoot from "@/components/BlogIndexBoot";
import LocaleShell from "@/components/LocaleShell";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "blog-ui-locale";

export default function BlogShell({ messages, allMessages, children }) {
  const pathname = usePathname();
  const isBlogIndex = pathname === "/blog" || pathname === "/blog/";

  const [uiLocale, setUiLocale] = useState("en");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored && allMessages?.[stored]) setUiLocale(stored);
    } catch {}
  }, [allMessages]);

  const handleLocaleChange = useCallback((e) => {
    const code = e.detail?.locale;
    if (code && allMessages?.[code]) {
      setUiLocale(code);
      try { localStorage.setItem(STORAGE_KEY, code); } catch {}
    }
  }, [allMessages]);

  useEffect(() => {
    window.addEventListener("blog-locale-change", handleLocaleChange);
    return () => window.removeEventListener("blog-locale-change", handleLocaleChange);
  }, [handleLocaleChange]);

  const activeMessages = allMessages?.[uiLocale] ?? messages;

  return (
    <LocaleShell locale={uiLocale} messages={activeMessages}>
      <main className="blog-page-main">
        {children}
        {isBlogIndex ? <BlogIndexBoot /> : null}
      </main>
    </LocaleShell>
  );
}
