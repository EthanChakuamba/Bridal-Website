import { useEffect, useState, useCallback } from "react";

/**
 * Minimal client-side router built on the History API.
 * Returns the current path (without query) and a navigate() helper.
 * Routes used: /, /bridal, /casual, /product/:id, /checkout,
 * /order/:orderNumber, /track, /admin, /admin/*
 */
export function useRouter() {
  const [path, setPath] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to) => {
    if (to === window.location.pathname) {
      window.scrollTo(0, 0);
      return;
    }
    window.history.pushState({}, "", to);
    setPath(to);
    window.scrollTo(0, 0);
  }, []);

  return { path, navigate };
}

/** Match a path against a pattern with :params, returning params or null. */
export function matchRoute(pattern, path) {
  const pSeg = pattern.split("/").filter(Boolean);
  const aSeg = path.split("/").filter(Boolean);
  if (pSeg.length !== aSeg.length) return null;
  const params = {};
  for (let i = 0; i < pSeg.length; i++) {
    if (pSeg[i].startsWith(":")) {
      params[pSeg[i].slice(1)] = decodeURIComponent(aSeg[i]);
    } else if (pSeg[i] !== aSeg[i]) {
      return null;
    }
  }
  return params;
}
