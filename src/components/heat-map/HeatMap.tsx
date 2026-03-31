'use client';

import { useRef, useState, useEffect } from 'react';
import { HeatMapItem } from '@/lib/types';
import { squarify } from './squarify';
import HeatMapCell from './HeatMapCell';

interface HeatMapProps {
  items: HeatMapItem[];
}

export default function HeatMap({ items }: HeatMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setSize({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const rects = size.width > 0 ? squarify(items, size) : [];

  return (
    <div
      ref={containerRef}
      className="relative w-full border-2 border-sketch-black overflow-hidden"
      style={{
        aspectRatio: '16 / 9',
        borderRadius: '10px 4px 14px 6px',
        boxShadow: '2px 3px 0px #1a1a1a',
      }}
    >
      {items.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="font-body text-sketch-muted text-lg">
            No positions to display
          </p>
        </div>
      )}
      {rects.map((rect) => (
        <HeatMapCell
          key={rect.data.symbol}
          symbol={rect.data.symbol}
          dailyChangePct={rect.data.daily_change_pct}
          x={rect.x}
          y={rect.y}
          width={rect.w}
          height={rect.h}
          containerWidth={size.width}
          containerHeight={size.height}
        />
      ))}
    </div>
  );
}
