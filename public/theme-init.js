// Apply dark mode before React loads to prevent a white flash.
// Kept as an external file (not inline) so the CSP can forbid inline scripts.
(function () {
  try {
    var saved = localStorage.getItem('theme');
    if (!saved || saved === 'dark') {
      document.documentElement.classList.add('dark');
      if (!saved) localStorage.setItem('theme', 'dark');
    }
  } catch {
    document.documentElement.classList.add('dark');
  }
})();
