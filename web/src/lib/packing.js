export const defaultPrint = { paper: 'a4', orientation: 'portrait', margin: 6, gap: 3, backs: true, duplex: 'long', offsetX: 0, offsetY: 0, crop: false, monochrome: false, rotate: true };
function paperSize(settings) {
  const [w, h] = settings.paper === 'letter' ? [215.9, 279.4] : [210, 297];
  return settings.orientation === 'landscape' ? { width: h, height: w } : { width: w, height: h };
}
const contains = (a, b) => b.x >= a.x && b.y >= a.y && b.x + b.w <= a.x + a.w + .0001 && b.y + b.h <= a.y + a.h + .0001;
function split(free, box) {
  const next = [];
  for (const r of free) {
    if (box.x >= r.x + r.w || box.x + box.w <= r.x || box.y >= r.y + r.h || box.y + box.h <= r.y) { next.push(r); continue; }
    if (box.x > r.x) next.push({ ...r, w: box.x - r.x });
    if (box.x + box.w < r.x + r.w) next.push({ ...r, x: box.x + box.w, w: r.x + r.w - box.x - box.w });
    if (box.y > r.y) next.push({ ...r, h: box.y - r.y });
    if (box.y + box.h < r.y + r.h) next.push({ ...r, y: box.y + box.h, h: r.y + r.h - box.y - box.h });
  }
  return next.filter((r, i) => r.w > .001 && r.h > .001 && !next.some((other, j) => i !== j && contains(other, r) && (!contains(r, other) || j < i)));
}
function place(items, settings, mode, paper) {
  const w = paper.width - settings.margin * 2 + settings.gap;
  const h = paper.height - settings.margin * 2 + settings.gap;
  const pages = [];
  for (const item of items) {
    let best;
    const search = (page, pageIndex) => {
      for (const free of page.free) for (const rotated of settings.rotate ? [false, true] : [false]) {
        const bw = (rotated ? item.height : item.width) + settings.gap;
        const bh = (rotated ? item.width : item.height) + settings.gap;
        if (bw > free.w + .0001 || bh > free.h + .0001) continue;
        const dw = free.w - bw, dh = free.h - bh;
        const score = mode === 0 ? Math.min(dw, dh) * 10000 + Math.max(dw, dh)
          : mode === 1 ? free.w * free.h - bw * bh : (free.y + bh) * 1000 + free.x;
        if (!best || score < best.score) best = { pageIndex, x: free.x, y: free.y, w: bw, h: bh, rotated, score };
      }
    };
    pages.forEach(search);
    if (!best) {
      const page = { free: [{ x: 0, y: 0, w, h }], items: [] };
      pages.push(page);
      search(page, pages.length - 1);
    }
    if (!best) throw new Error('CARD_TOO_LARGE');
    const page = pages[best.pageIndex];
    page.free = split(page.free, best);
    page.items.push({ ...item, x: best.x + settings.margin, y: best.y + settings.margin, rotated: best.rotated });
  }
  return pages.map((page) => page.items);
}
function pack(items, settings, paper) {
  if (!items.length) return [];
  const orders = [
    (a,b) => b.width * b.height - a.width * a.height,
    (a,b) => Math.max(b.width,b.height) - Math.max(a.width,a.height),
    (a,b) => b.height - a.height || b.width - a.width,
    (a,b) => b.width - a.width || b.height - a.height,
  ];
  let best, bestScore = Infinity;
  for (const order of orders) for (let mode = 0; mode < 3; mode++) {
    const pages = place([...items].sort(order), settings, mode, paper);
    const last = pages.at(-1);
    const score = pages.length * 1e8 + Math.max(...last.map((i) => i.y + (i.rotated ? i.width : i.height))) * 1000;
    if (score < bestScore) { best = pages; bestScore = score; }
  }
  return best;
}
function cropMarks({ x, y, boxWidth, boxHeight }) {
  const corners = [[x, y, -1, -1], [x + boxWidth, y, 1, -1], [x, y + boxHeight, -1, 1], [x + boxWidth, y + boxHeight, 1, 1]];
  return corners.flatMap(([cx, cy, dx, dy]) => [
    [cx + dx * .65, cy, cx + dx * 2.25, cy],
    [cx, cy + dy * .65, cx, cy + dy * 2.25],
  ]);
}

function sheetSide(items, settings, paper, reverse) {
  const mirrorX = settings.duplex === 'long' ? paper.height >= paper.width : paper.height < paper.width;
  const cards = items.map((item) => {
    const boxWidth = item.rotated ? item.height : item.width;
    const boxHeight = item.rotated ? item.width : item.height;
    const angle = item.rotated ? 90 : 0;
    const placed = { ...item, boxWidth, boxHeight, angle };
    if (reverse) {
      placed.x = (mirrorX ? paper.width - item.x - boxWidth : item.x) + settings.offsetX;
      placed.y = (mirrorX ? item.y : paper.height - item.y - boxHeight) + settings.offsetY;
      placed.angle = mirrorX ? -angle : 180 - angle;
    }
    return placed;
  });
  return { reverse, cards, marks: settings.crop ? cards.flatMap(cropMarks) : [] };
}

export function layoutPrint(items, settings) {
  const paper = paperSize(settings);
  const sides = settings.backs ? [false, true] : [false];
  const sheets = pack(items, settings, paper).map((sheet) => sides.map((reverse) => sheetSide(sheet, settings, paper, reverse)));
  return { paper, sheets };
}
