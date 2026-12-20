import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ScaledSlidePreviewProps {
  children: ReactNode;
  className?: string;
}

export function ScaledSlidePreview({ children, className = '' }: ScaledSlidePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 1280);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-[16/9] overflow-hidden ${className}`}
    >
      <div
        className="absolute top-0 left-0 origin-top-left pointer-events-none"
        style={{
          width: 1280,
          height: 720,
          transform: `scale(${scale})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
