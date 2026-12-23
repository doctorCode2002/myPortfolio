/**
 * The part of the intro that runs before the app's JavaScript exists.
 *
 * It decides whether the intro plays (once per tab, for everyone), then draws the logo as the page's files
 * arrive: progress is the share of real downloads that have finished. React
 * (intro-loader.tsx) counts as one of them, and once the drawing is complete
 * it takes over for the exit.
 */

export const INTRO_SEEN_KEY = "intro-seen";
export const INTRO_ART = "/intro/chrome.webp";

/** Fastest the whole logo may draw, for when everything is already cached. */
const MIN_DRAW_MS = 1500;
/** Time since navigation after which slow files are no longer waited for. */
const MAX_WAIT_MS = 6000;
/** Last resort if the app's JavaScript never arrives. */
const FAILSAFE_MS = 10_000;

/** Shared between the inline script and IntroLoader, as window.__intro. */
export type IntroState = {
  /** Set by IntroLoader: the app has hydrated and can run the exit. */
  app: boolean;
  /** The logo is fully drawn. Only ever true after `app`. */
  drawn: boolean;
  /** Called once, when the logo is fully drawn. */
  onDrawn: (() => void) | null;
};

declare global {
  interface Window {
    __intro?: IntroState;
  }
}

/** In development, any URL with ?intro replays it. */
const REPLAY =
  process.env.NODE_ENV === "development"
    ? `new URLSearchParams(location.search).has("intro")`
    : "false";

/**
 * Inline <head> script. Without it nothing sets data-intro, so the overlay
 * stays display:none. It only writes CSS variables on the overlay, the
 * artwork's href and the year (the page is prerendered, so the HTML holds the
 * year of the last deploy), so React has nothing to undo when it hydrates.
 */
export const HEAD_SCRIPT = `(function () {
  try {
    var html = document.documentElement;
    var saved = localStorage.getItem("motion");
    var motion = saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;
    html.dataset.motion = motion ? "on" : "off";
    if (sessionStorage.getItem("${INTRO_SEEN_KEY}") && !${REPLAY}) return;

    var intro = (window.__intro = { app: false, drawn: false, onDrawn: null });
    var stopped = false;
    html.setAttribute("data-intro", "");
    setTimeout(function () {
      if (intro.app) return;
      stopped = true;
      html.removeAttribute("data-intro");
    }, ${FAILSAFE_MS});

    var artReady = false;
    var art = new Image();
    art.fetchPriority = "high";
    art.onload = art.onerror = function () { artReady = true; };
    art.src = "${INTRO_ART}";

    var arrived = {};
    try {
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (e) { arrived[e.name] = true; });
      }).observe({ type: "resource", buffered: true });
    } catch (e) {}

    function share() {
      var all = 0, done = 0;
      function add(ok) { all++; if (ok) done++; }
      var complete = document.readyState === "complete";
      add(intro.app);
      add(artReady);
      add(document.readyState !== "loading");
      add(complete);
      document.querySelectorAll("script[src]:not([nomodule])").forEach(function (s) { add(complete || arrived[s.src]); });
      document.querySelectorAll('link[rel="stylesheet"]').forEach(function (l) { add(complete || l.sheet); });
      document.querySelectorAll('img:not([loading="lazy"])').forEach(function (i) { add(i.complete); });
      document.fonts.forEach(function (f) { if (f.status !== "unloaded") add(f.status !== "loading"); });
      return done / all;
    }

    var root, pen, length, last = 0, target = 0, p = 0, speed = 0;
    function tick(now) {
      if (stopped) return;
      requestAnimationFrame(tick);
      if (!pen) {
        root = document.querySelector(".intro-loader");
        // The year is the last part we need, so once it is there all of it is.
        var year = root && root.querySelector("[data-part=year]");
        if (!year) return;
        year.textContent = new Date().getFullYear();
        pen = root.querySelector("[data-part=pen]");
        length = pen.getTotalLength();
        root.querySelector("[data-part=art]").setAttribute("href", art.src);
      }
      var dt = last ? Math.min(now - last, 100) : 0;
      last = now;
      // Nothing to reveal until the artwork itself is here.
      if (artReady) target = Math.max(target, share());
      if (intro.app && now > ${MAX_WAIT_MS}) target = 1;
      var top = 1 / ${MIN_DRAW_MS};
      var want = Math.min(top, Math.max((target - p) / 220, target === 1 ? top / 6 : 0));
      speed += (want - speed) * Math.min(1, dt / 110);
      p = Math.min(target, p + speed * dt);
      var at = pen.getPointAtLength(length * p);
      root.style.setProperty("--intro-p", p);
      root.style.setProperty("--intro-x", at.x);
      root.style.setProperty("--intro-y", at.y);
      if (p < 1) return;
      stopped = true;
      intro.drawn = true;
      if (intro.onDrawn) intro.onDrawn();
    }
    requestAnimationFrame(tick);
  } catch (e) {}
})();`;
