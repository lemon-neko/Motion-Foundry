export const portrait = { width: 1080, height: 1920, fps: 30 } as const;
export const safe = { x: 100, y: 200, width: 800, height: 1280 } as const;
export type Box = { x: number; y: number; width: number; height: number };
export type Item = {
  name: string;
  box: Box;
  container?: Box;
  lines?: number;
  maxLines?: number;
  collision?: string;
};
const right = (r: Box) => r.x + r.width;
const bottom = (r: Box) => r.y + r.height;
function contains(a: Box, b: Box) {
  return (
    b.x >= a.x && b.y >= a.y && right(b) <= right(a) && bottom(b) <= bottom(a)
  );
}
export function inspectLayout(items: Item[]) {
  const issues: string[] = [];
  for (const [index, a] of items.entries()) {
    if (!contains(safe, a.box)) issues.push(a.name + " 超出安全区");
    if (a.container && !contains(a.container, a.box))
      issues.push(a.name + " 溢出容器");
    if (a.maxLines !== undefined && (a.lines ?? 1) > a.maxLines)
      issues.push(a.name + " 换行过多");
    if (!a.collision) continue;
    for (let j = 0; j < index; j++) {
      const b = items[j];
      if (a.collision !== b.collision) continue;
      const x =
        Math.min(right(a.box), right(b.box)) - Math.max(a.box.x, b.box.x);
      const y =
        Math.min(bottom(a.box), bottom(b.box)) - Math.max(a.box.y, b.box.y);
      if (x > 1 && y > 1) issues.push(b.name + " 与 " + a.name + " 重叠");
    }
  }
  return issues;
}
