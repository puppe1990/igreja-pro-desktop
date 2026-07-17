import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChurchLoader } from "@/components/ui/ChurchLoader";
import { useTranslation } from "@/lib/i18n";

const MIN_VISIBLE_MS = 220;

export function RouteChangeSpinner() {
  const location = useLocation();
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAtRef = useRef(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }

    startedAtRef.current = Date.now();
    setIsVisible(true);

    const scheduleHide = () => {
      const elapsed = Date.now() - startedAtRef.current;
      const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
      hideTimerRef.current = setTimeout(() => setIsVisible(false), remaining);
    };

    scheduleHide();

    return () => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [location.pathname, location.search, location.key]);

  if (!isVisible) return null;

  return (
    <ChurchLoader fullScreen size="md" label={t.common.loading} />
  );
}
