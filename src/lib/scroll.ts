/**
 * Smoothly scroll to an in-page section anchor even when the URL hash
 * already matches the target (e.g. clicking the same nav item twice).
 */
export function scrollToSection(href: string, onAfter?: () => void): boolean {
  if (!href || !href.startsWith('#')) {
    return false;
  }

  const targetId = href.slice(1);
  if (!targetId) {
    return false;
  }

  const element = document.getElementById(targetId);
  if (element) {
    if (window.location.hash !== href) {
      window.history.replaceState(window.history.state, '', href);
    }
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    onAfter?.();
    return true;
  }

  onAfter?.();
  return false;
}
