interface HeatMapCellProps {
  symbol: string;
  dailyChangePct: number;
  x: number;
  y: number;
  width: number;
  height: number;
  containerWidth: number;
  containerHeight: number;
}

function getCellColor(changePct: number): string {
  const clamped = Math.max(-5, Math.min(5, changePct));
  const t = (clamped + 5) / 10;
  const hue = t * 120;
  return `hsl(${hue}, 50%, 87%)`;
}

function getCellBorderColor(changePct: number): string {
  const clamped = Math.max(-5, Math.min(5, changePct));
  const t = (clamped + 5) / 10;
  const hue = t * 120;
  return `hsl(${hue}, 40%, 65%)`;
}

export default function HeatMapCell({
  symbol,
  dailyChangePct,
  x,
  y,
  width,
  height,
  containerWidth,
  containerHeight,
}: HeatMapCellProps) {
  const pctX = (x / containerWidth) * 100;
  const pctY = (y / containerHeight) * 100;
  const pctW = (width / containerWidth) * 100;
  const pctH = (height / containerHeight) * 100;

  const area = pctW * pctH;
  const showPercent = area > 80;
  const showText = area > 20;

  const sign = dailyChangePct >= 0 ? '+' : '';
  const bg = getCellColor(dailyChangePct);
  const border = getCellBorderColor(dailyChangePct);

  return (
    <div
      className="absolute flex flex-col items-center justify-center transition-transform hover:scale-[1.02] hover:z-10"
      style={{
        left: `${pctX}%`,
        top: `${pctY}%`,
        width: `${pctW}%`,
        height: `${pctH}%`,
        backgroundColor: bg,
        borderRadius: '6px 2px 8px 4px',
        border: `2px solid ${border}`,
      }}
      title={`${symbol}: ${sign}${dailyChangePct.toFixed(2)}%`}
    >
      {showText && (
        <span className="font-heading text-sketch-black font-bold leading-tight" style={{
          fontSize: area > 300 ? '1.25rem' : area > 100 ? '1rem' : '0.75rem',
        }}>
          {symbol}
        </span>
      )}
      {showPercent && (
        <span className="font-body text-sketch-black/70 leading-tight" style={{
          fontSize: area > 300 ? '0.875rem' : '0.7rem',
        }}>
          {sign}{dailyChangePct.toFixed(1)}%
        </span>
      )}
    </div>
  );
}
