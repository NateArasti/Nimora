import { renderCard, fitCards, renderBack } from './cards.js';

function grayscale(svg) {
  return svg.replace(/#[0-9a-f]{6}\b/gi, (hex) => {
    const c = hex.slice(1).match(/../g).map((v) => parseInt(v,16));
    const gray = Math.round(c[0]*.2126 + c[1]*.7152 + c[2]*.0722).toString(16).padStart(2,'0');
    return `#${gray}${gray}${gray}`;
  });
}
function rotateCanvas(canvas, angle, monochrome) {
  const result = document.createElement('canvas');
  const sideways = Math.abs(angle) === 90;
  result.width = sideways ? canvas.height : canvas.width;
  result.height = sideways ? canvas.width : canvas.height;
  const context = result.getContext('2d');
  context.translate(result.width/2,result.height/2);
  context.rotate(angle * Math.PI / 180);
  context.drawImage(canvas,-canvas.width/2,-canvas.height/2);
  if (monochrome) {
    const pixels = context.getImageData(0,0,result.width,result.height);
    for (let i=0;i<pixels.data.length;i+=4) {
      const value = pixels.data[i]*.2126 + pixels.data[i+1]*.7152 + pixels.data[i+2]*.0722;
      pixels.data[i] = pixels.data[i+1] = pixels.data[i+2] = value;
    }
    context.putImageData(pixels,0,0);
  }
  return result;
}
export async function createPdf({ paper, sheets }, { orientation, monochrome }, onProgress) {
  const [{ jsPDF }, { toCanvas, getFontEmbedCSS }] = await Promise.all([import('jspdf'),import('html-to-image')]);
  await import('svg2pdf.js');
  await document.fonts.load('400 16px "EB Garamond"');
  await document.fonts.load('600 16px "EB Garamond"');
  await document.fonts.ready;
  const format = [paper.width, paper.height];
  const doc = new jsPDF({ unit:'mm', format, orientation, compress:true });
  doc.setProperties({ title:'Nimora · Assets', creator:'Nimora', author:'NateArasti' });
  const host = document.createElement('div');
  host.className = 'export-host';
  document.body.append(host);
  const faces = new Map(), backs = new Map(), rotations = new Map();
  const pages = sheets.flat();
  let fontEmbedCSS;
  try {
    for (const [index, { reverse, cards, marks }] of pages.entries()) {
      if (index) doc.addPage(format, orientation);
      onProgress?.(index + 1, pages.length);
      for (const item of cards) {
        const { x, y, boxWidth, boxHeight, angle, large } = item;
        const width = large ? 520 : 252;
        if (reverse && !item.card.backSvg) {
          const backKey = JSON.stringify([large, item.style]);
          if (!backs.has(backKey)) {
            const back = renderBack(item.card, item.style);
            backs.set(backKey, monochrome ? grayscale(back) : back);
          }
          const source = new DOMParser().parseFromString(backs.get(backKey), 'image/svg+xml').documentElement;
          const height = 352;
          const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('viewBox', `0 0 ${item.rotated ? height : width} ${item.rotated ? width : height}`);
          const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          const transform = angle === 90 ? `translate(${height} 0) rotate(90)` : angle === -90 ? `translate(0 ${width}) rotate(-90)` : angle === 180 ? `translate(${width} ${height}) rotate(180)` : '';
          if (transform) group.setAttribute('transform', transform);
          group.append(source);
          svg.append(group);
          await doc.svg(svg, { x, y, width: boxWidth, height: boxHeight });
          continue;
        }
        const faceKey = `${item.key}:${reverse}`;
        if (!faces.has(faceKey)) {
          host.innerHTML = reverse ? renderBack(item.card, item.style) : renderCard(item.card, item.style);
          const node = host.firstElementChild;
          node.style.width = `${width}px`;
          await Promise.all([...node.querySelectorAll('img')].map((image) => image.decode()));
          fitCards(host);
          if (node.hasAttribute('data-overflow')) throw new Error('CARD_OVERFLOW', { cause: item.card.name });
          fontEmbedCSS ??= await getFontEmbedCSS(node);
          const canvas = await toCanvas(node, { pixelRatio: item.width * 300 / 25.4 / width, fontEmbedCSS, backgroundColor: 'transparent' });
          faces.set(faceKey, canvas);
        }
        const imageKey = `${faceKey}:${angle}`;
        if (!rotations.has(imageKey)) {
          rotations.set(imageKey, rotateCanvas(faces.get(faceKey), angle, monochrome).toDataURL('image/png'));
        }
        doc.addImage(rotations.get(imageKey), 'PNG', x, y, boxWidth, boxHeight, imageKey, 'FAST');
      }
      if (marks.length) {
        doc.setDrawColor(85);
        doc.setLineWidth(.1);
        for (const mark of marks) doc.line(...mark);
      }
    }
    doc.save('Nimora-assets.pdf');
  } finally { host.remove(); }
}
