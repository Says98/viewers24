import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Instant jump to top (bypasses CSS smooth-scroll on route changes). */
export const scrollToTop = () => {
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';
  window.scrollTo(0, 0);
  html.style.scrollBehavior = previous;
};

/**
 * Scrolls to the top of the page whenever the route pathname changes.
 */
export const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    scrollToTop();
  }, [pathname]);

  return null;
};
