/**
 * Tiny, dependency-free renderer for the lightweight markdown used in
 * `Article.body`:
 *   - `## heading`  /  `### sub heading`
 *   - `- bullet`
 *   - `| a | b |` pipe tables (with a `---` separator row)
 *   - blank line separated paragraphs
 *   - `**bold**` inline emphasis
 *
 * Anything else is treated as plain text, so an unexpected character can never
 * break the article page.
 */

export type ArticleBlock =
  | { type: 'h2'; text: string; id: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] };

const TABLE_SEPARATOR = /^:?-{2,}:?$/;

function splitTableRow(line: string): string[] {
  return line
    .slice(1, -1)
    .split('|')
    .map((cell) => cell.trim());
}

export function parseArticleBody(source: string): ArticleBlock[] {
  const lines = (source ?? '').replace(/\r\n/g, '\n').split('\n');
  const blocks: ArticleBlock[] = [];

  let paragraph: string[] = [];
  let bullets: string[] = [];
  let tableRows: string[][] = [];
  let h2Count = 0;

  const flushParagraph = () => {
    if (!paragraph.length) return;
    const text = paragraph.join(' ').replace(/\s+/g, ' ').trim();
    if (text) blocks.push({ type: 'p', text });
    paragraph = [];
  };
  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push({ type: 'ul', items: bullets });
    bullets = [];
  };
  const flushTable = () => {
    if (!tableRows.length) return;
    const [head, ...rows] = tableRows;
    blocks.push({ type: 'table', head, rows });
    tableRows = [];
  };
  const flushAll = () => {
    flushParagraph();
    flushBullets();
    flushTable();
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      flushAll();
      const level = heading[1].length;
      const text = heading[2].trim();
      if (level <= 2) {
        h2Count += 1;
        blocks.push({ type: 'h2', text, id: `bakhsh-${h2Count}` });
      } else {
        blocks.push({ type: 'h3', text });
      }
      continue;
    }

    if (line.startsWith('|') && line.endsWith('|') && line.length > 2) {
      flushParagraph();
      flushBullets();
      const cells = splitTableRow(line);
      if (cells.length && cells.every((cell) => TABLE_SEPARATOR.test(cell))) continue;
      tableRows.push(cells);
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      flushParagraph();
      flushTable();
      bullets.push(line.replace(/^[-*•]\s+/, '').trim());
      continue;
    }

    flushBullets();
    flushTable();
    paragraph.push(line);
  }

  flushAll();
  return blocks;
}

/** Heading anchors used by the in-article table of contents. */
export function extractArticleHeadings(source: string): { id: string; text: string }[] {
  return parseArticleBody(source)
    .filter((block): block is { type: 'h2'; text: string; id: string } => block.type === 'h2')
    .map((block) => ({ id: block.id, text: block.text }));
}
