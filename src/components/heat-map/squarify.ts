import { HeatMapItem, TreeMapRect } from '@/lib/types';

interface Container {
  x: number;
  y: number;
  w: number;
  h: number;
}

function worstAspectRatio(row: number[], length: number): number {
  const totalArea = row.reduce((s, v) => s + v, 0);
  let worst = 0;
  for (const area of row) {
    const rowWidth = totalArea / length;
    const rowHeight = area / rowWidth;
    const ratio = Math.max(rowWidth / rowHeight, rowHeight / rowWidth);
    if (ratio > worst) worst = ratio;
  }
  return worst;
}

export function squarify(
  items: HeatMapItem[],
  container: { width: number; height: number }
): TreeMapRect[] {
  if (items.length === 0 || container.width <= 0 || container.height <= 0) {
    return [];
  }

  const totalValue = items.reduce((s, i) => s + i.market_value, 0);
  if (totalValue <= 0) return [];

  const totalArea = container.width * container.height;
  const sorted = [...items].sort((a, b) => b.market_value - a.market_value);

  const areas = sorted.map((item) => (item.market_value / totalValue) * totalArea);

  const rects: TreeMapRect[] = [];
  let remaining: Container = { x: 0, y: 0, w: container.width, h: container.height };
  let row: number[] = [];
  let rowIndices: number[] = [];
  let i = 0;

  while (i < areas.length) {
    const shortSide = Math.min(remaining.w, remaining.h);

    if (row.length === 0) {
      row.push(areas[i]);
      rowIndices.push(i);
      i++;
      continue;
    }

    const currentWorst = worstAspectRatio(row, shortSide);
    const candidateRow = [...row, areas[i]];
    const candidateWorst = worstAspectRatio(candidateRow, shortSide);

    if (candidateWorst <= currentWorst) {
      row.push(areas[i]);
      rowIndices.push(i);
      i++;
    } else {
      remaining = layoutRow(row, rowIndices, sorted, remaining, rects);
      row = [];
      rowIndices = [];
    }
  }

  if (row.length > 0) {
    layoutRow(row, rowIndices, sorted, remaining, rects);
  }

  return rects;
}

function layoutRow(
  row: number[],
  indices: number[],
  items: HeatMapItem[],
  container: Container,
  out: TreeMapRect[]
): Container {
  const totalArea = row.reduce((s, v) => s + v, 0);
  const horizontal = container.w >= container.h;

  if (horizontal) {
    const rowWidth = totalArea / container.h;
    let y = container.y;

    for (let i = 0; i < row.length; i++) {
      const h = row[i] / rowWidth;
      out.push({
        x: container.x,
        y,
        w: rowWidth,
        h,
        data: items[indices[i]],
      });
      y += h;
    }

    return {
      x: container.x + rowWidth,
      y: container.y,
      w: container.w - rowWidth,
      h: container.h,
    };
  } else {
    const rowHeight = totalArea / container.w;
    let x = container.x;

    for (let i = 0; i < row.length; i++) {
      const w = row[i] / rowHeight;
      out.push({
        x,
        y: container.y,
        w,
        h: rowHeight,
        data: items[indices[i]],
      });
      x += w;
    }

    return {
      x: container.x,
      y: container.y + rowHeight,
      w: container.w,
      h: container.h - rowHeight,
    };
  }
}
