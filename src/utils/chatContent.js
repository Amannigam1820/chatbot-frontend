/**
 * Splits plain-text advisor replies into renderable blocks.
 */

const SECTION_HEADER = /^[A-Z][A-Z0-9\s&]+$/;
const NUMBERED_PRODUCT = /^\d+\.\s+/;
const BULLET = /^[-•]\s/;

export function parseChatContent(text) {
  if (!text) return [];

  const normalized = text
    .replace(/\r\n/g, '\n')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^---+$/gm, '')
    .replace(/\|/g, '')
    .trim();

  const rawBlocks = normalized.split(/\n\n+/).filter(Boolean);
  const blocks = [];

  rawBlocks.forEach((block, index) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);

    if (
      lines.length >= 1 &&
      lines.every((l) => SECTION_HEADER.test(l)) &&
      lines[0].length < 40
    ) {
      lines.forEach((l, i) =>
        blocks.push({ type: 'heading', key: `h-${index}-${i}`, text: l })
      );
      return;
    }

    if (lines.length === 1 && SECTION_HEADER.test(lines[0]) && lines[0].length < 40) {
      blocks.push({ type: 'heading', key: `h-${index}`, text: lines[0] });
      return;
    }

    if (NUMBERED_PRODUCT.test(lines[0]) && lines.length > 1) {
      blocks.push({
        type: 'productCard',
        key: `pc-${index}`,
        title: lines[0],
        details: lines.slice(1).map((l) => l.replace(/^\s+/, '')),
      });
      return;
    }

    if (lines.length === 1 && NUMBERED_PRODUCT.test(lines[0])) {
      blocks.push({ type: 'productTitle', key: `pt-${index}`, text: lines[0] });
      return;
    }

    const isNumberedList = lines.every((l) => /^\d+\.\s/.test(l)) && lines.length > 1;
    const isBulletList = lines.every(
      (l) => BULLET.test(l) || /^\s*-\s/.test(l) || /^(Interest|Monthly|Total|EMI|Suitability|Why|Loan|Preferred|Existing)/i.test(l)
    );

    if (lines.length >= 2 && lines.every((l) => /^-\s/.test(l) || /^Loan |^Monthly |^Existing |^Preferred /.test(l))) {
      blocks.push({
        type: 'ul',
        key: `ul-${index}`,
        items: lines.map((l) => l.replace(/^-\s*/, '')),
      });
      return;
    }

    if (isNumberedList) {
      blocks.push({
        type: 'ol',
        key: `ol-${index}`,
        items: lines.map((l) => l.replace(/^\d+\.\s*/, '')),
      });
      return;
    }

    if (isBulletList) {
      blocks.push({
        type: 'ul',
        key: `ul-${index}`,
        items: lines.map((l) => l.replace(/^[-•]\s*/, '').replace(/^\s+-\s*/, '')),
      });
      return;
    }

    const detailLines = lines.filter((l) => /^\s{0,3}-?\s*(Interest|Monthly|Total|EMI|Suitability|Why)/i.test(l));
    const productLine = lines.find((l) => NUMBERED_PRODUCT.test(l));

    if (productLine && detailLines.length >= 2) {
      blocks.push({
        type: 'productCard',
        key: `pc-${index}`,
        title: productLine,
        details: lines.filter((l) => l !== productLine && l.startsWith('-') || /^\s{2,}/.test(l) || /^(Interest|Monthly|Total|EMI|Suitability|Why)/i.test(l)),
      });
      return;
    }

    blocks.push({
      type: 'p',
      key: `p-${index}`,
      text: lines.join('\n'),
    });
  });

  return mergeProductBlocks(blocks);
}

/** Group "1. Product" title with following detail bullets */
function mergeProductBlocks(blocks) {
  const merged = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];

    if (block.type === 'productTitle' || (block.type === 'p' && NUMBERED_PRODUCT.test(block.text.split('\n')[0]))) {
      const title = block.type === 'productTitle' ? block.text : block.text.split('\n')[0];
      const details = [];
      i += 1;

      while (i < blocks.length) {
        const next = blocks[i];
        if (
          next.type === 'heading' ||
          next.type === 'productTitle' ||
          (next.type === 'p' && NUMBERED_PRODUCT.test(next.text.split('\n')[0]))
        ) {
          break;
        }
        if (next.type === 'p' && next.text.startsWith('-')) {
          details.push(...next.text.split('\n').filter((l) => l.trim().startsWith('-')));
          i += 1;
          continue;
        }
        if (next.type === 'p' && /^(Interest|Monthly|Total|EMI|Suitability|Why)/i.test(next.text)) {
          details.push(next.text);
          i += 1;
          continue;
        }
        break;
      }

      merged.push({
        type: 'productCard',
        key: block.key,
        title,
        details,
      });
      continue;
    }

    merged.push(block);
    i += 1;
  }

  return merged;
}
