import type { ReactNode } from 'react';

/**
 * Minimal description formatter.
 *
 * The admin panel writes a tiny markdown subset and the public pages render it
 * with React elements, so the stored text is never parsed as HTML: an injected
 * `<script>` can only ever become visible characters. Supported syntax:
 *
 *   ## Title        level-2 heading
 *   ### Subtitle   level-3 heading
 *   > note         blockquote (consecutive lines join)
 *   - item         list (consecutive lines join)
 *   **bold**       strong
 *   *italic*       emphasis
 *
 * A single newline inside a paragraph is kept and shown by `white-space:
 * pre-line`; a blank line starts a new paragraph.
 */
type Inline = { text: string; strong?: boolean; em?: boolean };

type Block =
  | { kind: 'h2' | 'h3' | 'p'; inlines: Inline[] }
  | { kind: 'quote'; lines: Inline[][] }
  | { kind: 'list'; items: Inline[][] };

/**
 * Emphasis needs a non-space character on both ends, so a lone asterisk
 * (`2 * 3 = 6`) or an unterminated one (`**suelto`) stays literal.
 */
const INLINE_PATTERN = /\*\*(\S(?:[^*]*?\S)?)\*\*|\*(\S(?:[^*]*?\S)?)\*/g;

function parseInline(text: string): Inline[] {
  const inlines: Inline[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      inlines.push({ text: text.slice(lastIndex, index) });
    }

    if (match[1] !== undefined) {
      inlines.push({ text: match[1], strong: true });
    } else if (match[2] !== undefined) {
      inlines.push({ text: match[2], em: true });
    }

    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    inlines.push({ text: text.slice(lastIndex) });
  }

  return inlines;
}

function isQuote(line: string): boolean {
  return line.trimStart().startsWith('>');
}

function isListItem(line: string): boolean {
  return /^\s*- /.test(line);
}

function isHeading(line: string): boolean {
  return line.startsWith('## ');
}

function parseBlocks(text: string): Block[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: Block[] = [];
  let index = 0;

  const startsBlock = (line: string) =>
    isHeading(line) || isQuote(line) || isListItem(line) || line.trim() === '';

  while (index < lines.length) {
    const line = lines[index];

    if (line.trim() === '') {
      index += 1;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push({ kind: 'h3', inlines: parseInline(line.slice(4)) });
      index += 1;
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push({ kind: 'h2', inlines: parseInline(line.slice(3)) });
      index += 1;
      continue;
    }

    if (isQuote(line)) {
      const quoteLines: Inline[][] = [];
      while (index < lines.length && isQuote(lines[index])) {
        quoteLines.push(parseInline(lines[index].trimStart().slice(1).trim()));
        index += 1;
      }
      blocks.push({ kind: 'quote', lines: quoteLines });
      continue;
    }

    if (isListItem(line)) {
      const items: Inline[][] = [];
      while (index < lines.length && isListItem(lines[index])) {
        items.push(parseInline(lines[index].replace(/^\s*- /, '')));
        index += 1;
      }
      blocks.push({ kind: 'list', items });
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length && !startsBlock(lines[index])) {
      paragraph.push(lines[index]);
      index += 1;
    }
    blocks.push({ kind: 'p', inlines: parseInline(paragraph.join('\n')) });
  }

  return blocks;
}

function renderInlines(inlines: Inline[]): ReactNode[] {
  return inlines.map((inline, position) => {
    if (inline.strong) {
      return <strong key={position}>{inline.text}</strong>;
    }
    if (inline.em) {
      return <em key={position}>{inline.text}</em>;
    }
    return inline.text;
  });
}

interface DescriptionMarkdownProps {
  text: string;
  className?: string;
}

export function DescriptionMarkdown({
  text,
  className,
}: DescriptionMarkdownProps) {
  const blocks = parseBlocks(text);

  return (
    <div className={className ? `md ${className}` : 'md'}>
      {blocks.map((block, position) => {
        if (block.kind === 'h2') {
          return <h2 key={position}>{renderInlines(block.inlines)}</h2>;
        }
        if (block.kind === 'h3') {
          return <h3 key={position}>{renderInlines(block.inlines)}</h3>;
        }
        if (block.kind === 'quote') {
          return (
            <blockquote key={position}>
              <p>{block.lines.map((line) => renderInlines(line))}</p>
            </blockquote>
          );
        }
        if (block.kind === 'list') {
          return (
            <ul key={position}>
              {block.items.map((item, itemPosition) => (
                <li key={itemPosition}>{renderInlines(item)}</li>
              ))}
            </ul>
          );
        }
        return <p key={position}>{renderInlines(block.inlines)}</p>;
      })}
    </div>
  );
}

/**
 * Strips the subset markup and collapses every line into one string, for
 * excerpts that must not show `**negrita**` literally (catalog grid).
 */
export function descriptionToPlainText(text: string): string {
  const words: string[] = [];

  for (const block of parseBlocks(text)) {
    if (block.kind === 'quote') {
      for (const line of block.lines) {
        words.push(...line.map((inline) => inline.text));
      }
      continue;
    }
    if (block.kind === 'list') {
      for (const item of block.items) {
        words.push(...item.map((inline) => inline.text));
      }
      continue;
    }
    words.push(...block.inlines.map((inline) => inline.text));
  }

  return words.join(' ').split(/\s+/).filter(Boolean).join(' ');
}
