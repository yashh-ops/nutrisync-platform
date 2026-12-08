import { useEffect, useState } from 'react';

// Morning 5:00-11:59, afternoon 12:00-16:59, evening 17:00-20:59, night 21:00-4:59, by the device's own clock.
export function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

// Re-checks every minute, so a page left open changes its greeting at the right time without a reload.
export function useGreeting() {
  const [text, setText] = useState(() => greetingFor(new Date().getHours()));
  useEffect(() => {
    const timer = setInterval(() => setText(greetingFor(new Date().getHours())), 60 * 1000);
    return () => clearInterval(timer);
  }, []);
  return text;
}
