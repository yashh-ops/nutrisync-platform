import { useEffect, useState } from 'react';

// True while the page is being scrolled, false again `delay` ms after it stops. Used to slide the floating bottom
// bar out of the way during a scroll and bring it back when the person stops.
export function useHideOnScroll(delay = 220) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let timer;
    const onScroll = () => {
      setHidden(true);
      clearTimeout(timer);
      timer = setTimeout(() => setHidden(false), delay);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timer);
    };
  }, [delay]);
  return hidden;
}
