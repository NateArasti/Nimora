import { PDFDocument } from 'pdf-lib';

export async function applyPageFrame(content, frame) {
  const document = await PDFDocument.load(content, { updateMetadata: false });
  const [overlay] = await document.embedPdf(frame, [0]);
  for (const page of document.getPages()) {
    page.drawPage(overlay, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
  }
  return document.save();
}
