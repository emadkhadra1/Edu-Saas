import { useEffect } from "react";

export interface PageMeta {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

function setMetaTag(
  attr: "name" | "property",
  key: string,
  content: string,
): () => void {
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  );
  const created = !el;
  const previous = el?.getAttribute("content") ?? null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
  return () => {
    if (!el) return;
    if (created) {
      el.remove();
    } else if (previous !== null) {
      el.setAttribute("content", previous);
    }
  };
}

/**
 * Dynamically sets the document title and Open Graph / Twitter meta tags for
 * the current page, restoring the previous values on unmount. Useful for
 * public, shareable pages (teacher/center sites) so links preview nicely on
 * WhatsApp/Facebook.
 */
export function usePageMeta(meta: PageMeta): void {
  const { title, description, image, url } = meta;

  useEffect(() => {
    const cleanups: Array<() => void> = [];

    const previousTitle = document.title;
    if (title) {
      document.title = title;
      cleanups.push(() => {
        document.title = previousTitle;
      });
      cleanups.push(setMetaTag("property", "og:title", title));
      cleanups.push(setMetaTag("name", "twitter:title", title));
    }

    if (description) {
      cleanups.push(setMetaTag("name", "description", description));
      cleanups.push(setMetaTag("property", "og:description", description));
      cleanups.push(setMetaTag("name", "twitter:description", description));
    }

    if (image) {
      cleanups.push(setMetaTag("property", "og:image", image));
      cleanups.push(setMetaTag("name", "twitter:image", image));
    }

    if (url) {
      cleanups.push(setMetaTag("property", "og:url", url));
    }

    cleanups.push(setMetaTag("property", "og:type", "profile"));

    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  }, [title, description, image, url]);
}
