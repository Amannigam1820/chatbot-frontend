import { useEffect, useState } from 'react';

export default function AnimatedCounter({ value, formatFn }) {
  const numeric = Number(value) || 0;
  const [text, setText] = useState(() =>
    formatFn ? formatFn(numeric) : numeric.toLocaleString('en-IN')
  );

  useEffect(() => {
    const start = performance.now();
    const duration = 800;
    let frameId;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const current = Math.round(numeric * eased);
      setText(formatFn ? formatFn(current) : current.toLocaleString('en-IN'));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numeric, formatFn]);

  return <span>{text}</span>;
}
