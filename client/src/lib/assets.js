import { useEffect, useLayoutEffect, useState } from 'react';

/* ---------------- Stylesheets ----------------
 * The template ships a separate stylesheet per page (main_styles.css, categories.css, ...)
 * that reuse the same class names, exactly like the original multi-page site.
 * Each page loads only its own sheets; they are removed when the page unmounts.
 */
const sheets = new Map(); // href -> { el, count, loaded, promise }

function acquire(href) {
  let entry = sheets.get(href);
  if (!entry) {
    const el = document.createElement('link');
    el.rel = 'stylesheet';
    el.href = href;
    entry = { el, count: 0, loaded: false };
    entry.promise = new Promise((resolve) => {
      el.onload = () => {
        entry.loaded = true;
        resolve();
      };
      el.onerror = () => {
        entry.loaded = true;
        resolve();
      };
    });
    document.head.appendChild(el);
    sheets.set(href, entry);
  }
  entry.count += 1;
  return entry.promise;
}

function release(href) {
  const entry = sheets.get(href);
  if (!entry) return;
  entry.count -= 1;
  // Delay so the next page can re-use shared sheets (bootstrap, font-awesome) without a flash.
  setTimeout(() => {
    if (entry.count <= 0) {
      entry.el.remove();
      sheets.delete(href);
    }
  }, 50);
}

/** Loads the given stylesheets while the component is mounted. Returns true once loaded. */
export function useStylesheets(hrefs) {
  const key = hrefs.join('|');
  const [ready, setReady] = useState(() => hrefs.every((h) => sheets.get(h)?.loaded));

  useLayoutEffect(() => {
    let active = true;
    const list = key.split('|');
    Promise.all(list.map(acquire)).then(() => active && setReady(true));
    return () => {
      active = false;
      list.forEach(release);
    };
  }, [key]);

  return ready;
}

/* ---------------- Scripts (jQuery + Owl Carousel from the template) ---------------- */
const scripts = new Map();

export function loadScript(src) {
  if (!scripts.has(src)) {
    scripts.set(
      src,
      new Promise((resolve, reject) => {
        const el = document.createElement('script');
        el.src = src;
        el.async = false;
        el.onload = resolve;
        el.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.body.appendChild(el);
      }),
    );
  }
  return scripts.get(src);
}

let owlPromise;
export function loadOwl() {
  if (!owlPromise) {
    owlPromise = loadScript('/frontend/js/jquery-3.2.1.min.js')
      .then(() => loadScript('/frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.js'))
      .then(() => window.jQuery);
  }
  return owlPromise;
}

/** Sets document.title while mounted. */
export function useTitle(title) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
