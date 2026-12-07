import { useEffect } from "react";

const APP_NAME = "CBT NATEXA";

export function usePageTitle(title?: string) {
  useEffect(() => {
    if (title && title.trim().length > 0) {
      document.title = `${title.trim()} | ${APP_NAME}`;
    } else {
      document.title = APP_NAME;
    }
  }, [title]);
}

export default usePageTitle;
