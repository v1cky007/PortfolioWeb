import React, { useState } from "react";
import { Sun, Moon } from "lucide-react";

const ThemeToggle = () => {
  // public/theme-init.js already applied the saved theme before React loaded,
  // so the <html> class is the source of truth.
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );

  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // storage unavailable (private mode); the toggle still works for this visit
    }
    document.documentElement.classList.toggle("dark", next);
  };

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative w-9 h-9 rounded-full border border-themed bg-transparent flex items-center justify-center hover:bg-[#BF00FF]/10 hover:border-[#BF00FF]/40 transition-all duration-300"
    >
      <Moon
        size={16}
        className={`absolute transition-all duration-300 text-themed ${
          isDark ? "opacity-100 rotate-0" : "opacity-0 -rotate-90"
        }`}
      />
      <Sun
        size={16}
        className={`absolute transition-all duration-300 text-themed ${
          isDark ? "opacity-0 rotate-90" : "opacity-100 rotate-0"
        }`}
      />
    </button>
  );
};

export default ThemeToggle;
