import { useEffect } from "react";

export const SITE_TITLE = "M. Vigneash | Cybersecurity & Full-Stack Developer Portfolio";

/** Set the browser tab title while a page is shown. */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title || SITE_TITLE;
  }, [title]);
}
