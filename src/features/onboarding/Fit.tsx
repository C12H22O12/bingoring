import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** Scales fixed-size artwork to whatever room the phone leaves. */
export function Fit({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const box = ref.current!;
    const measure = () => setScale(Math.min(box.clientWidth / width, box.clientHeight / height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [width, height]);
  return (
    <div ref={ref} className="absolute inset-0">
      <div className="absolute top-1/2 left-1/2" style={{ width, height, transform: `translate(-50%, -50%) scale(${scale})` }}>{children}</div>
    </div>
  );
}
