"use client";

import katex from "katex";
import "katex/dist/katex.min.css";

/** Renders a LaTeX math string with KaTeX (no MathJax, no runtime layout thrash). */
export default function TeX({
  children,
  block = false,
  className,
}: {
  children: string;
  block?: boolean;
  className?: string;
}) {
  const html = katex.renderToString(children, {
    throwOnError: false,
    displayMode: block,
    strict: false,
  });
  if (block) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
