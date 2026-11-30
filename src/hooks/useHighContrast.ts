import { useCallback, useEffect, useState } from "react";

const CONTRAST_STORAGE_KEY = "giftfinder_high_contrast_enabled";

export function useHighContrast() {
  const [isHighContrast, setIsHighContrast] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CONTRAST_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [autoReason, setAutoReason] = useState<string | null>(null);

  useEffect(() => {
    const rootElement = document.documentElement;
    if (isHighContrast) {
      rootElement.classList.add("high-contrast");
    } else {
      rootElement.classList.remove("high-contrast");
    }

    try {
      window.localStorage.setItem(CONTRAST_STORAGE_KEY, String(isHighContrast));
    } catch {
      // تجاهل خطأ التخزين لو كان محظوراً
    }
  }, [isHighContrast]);

  const toggleHighContrast = useCallback(() => {
    setIsHighContrast((prev) => {
      const nextValue = !prev;
      if (!nextValue) {
        setAutoReason(null);
      }
      return nextValue;
    });
  }, []);

  const enableAutoHighContrast = useCallback(
    (shouldEnable: boolean, reason: string) => {
      if (shouldEnable && !isHighContrast) {
        setIsHighContrast(true);
        setAutoReason(reason);
      }
    },
    [isHighContrast]
  );

  return {
    isHighContrast,
    autoReason,
    toggleHighContrast,
    enableAutoHighContrast,
  };
}
