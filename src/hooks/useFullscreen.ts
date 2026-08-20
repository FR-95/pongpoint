import { useCallback, useEffect, useState } from 'react';

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(() => Boolean(document.fullscreenElement));

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      // iOS Safari kennt requestFullscreen (noch) nicht – dort bleibt der Button wirkungslos.
      void document.documentElement.requestFullscreen?.();
    }
  }, []);

  return { isFullscreen, toggle, isSupported: Boolean(document.documentElement.requestFullscreen) };
}
