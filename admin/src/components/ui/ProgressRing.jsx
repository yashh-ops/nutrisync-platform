import { useEffect, useState } from 'react';

// A circular progress figure with room for text in the middle. It draws itself once when it appears and glides when
// the value changes. Capped at a full circle; the numbers you put inside are not capped. Over a target is amber.
export function ProgressRing({ value, max, size = 132, stroke = 12, label, over = false, children }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = max > 0 ? Math.min(1, value / max) : 0;
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div role="img" aria-label={label} className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-brand-100" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={drawn ? circumference * (1 - fraction) : circumference}
          className={`transition-[stroke-dashoffset] duration-1000 ease-out ${over ? 'stroke-accent' : 'stroke-brand-600'}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">{children}</div>
    </div>
  );
}
