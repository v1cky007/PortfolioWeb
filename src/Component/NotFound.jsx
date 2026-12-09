import React from "react";
import { Home } from "lucide-react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const NotFound = () => {
  useDocumentTitle("Page not found | M. Vigneash");
  return (
    <main className="min-h-screen section-dark flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-8xl sm:text-9xl font-bold text-[#BF00FF]/20 mb-4" aria-hidden="true">404</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-themed mb-3">Page Not Found</h1>
        <p className="text-themed-muted text-sm sm:text-base mb-8 max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <a
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9a00cc] text-[#fff] font-semibold text-sm hover:bg-[#8400b0] transition-colors"
        >
          <Home size={16} aria-hidden="true" />
          Back to Home
        </a>
      </div>
    </main>
  );
};

export default NotFound;
