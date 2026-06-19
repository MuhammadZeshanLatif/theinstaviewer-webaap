"use client";

import BlogIndexBoot from "@/components/BlogIndexBoot";
import LocaleShell from "@/components/LocaleShell";
import { usePathname } from "next/navigation";

export default function BlogShell({ messages, children }) {
  const pathname = usePathname();
  const isBlogIndex = pathname === "/blog" || pathname === "/blog/";

  return (
    <LocaleShell locale="en" messages={messages}>
      <main className="blog-page-main">
        {children}
        {isBlogIndex ? <BlogIndexBoot /> : null}
      </main>
    </LocaleShell>
  );
}
