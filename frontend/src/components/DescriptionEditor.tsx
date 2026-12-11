import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from 'react';
import { DescriptionMarkdown } from '../lib/markdown';

type CommandId = 'bold' | 'italic' | 'h2' | 'quote' | 'list';

interface Command {
  id: CommandId;
  label: string;
  group: 'emphasis' | 'structure';
}

const COMMANDS: readonly Command[] = [
  { id: 'bold', label: 'Negrita', group: 'emphasis' },
  { id: 'italic', label: 'Cursiva', group: 'emphasis' },
  { id: 'h2', label: 'Título', group: 'structure' },
  { id: 'quote', label: 'Nota', group: 'structure' },
  { id: 'list', label: 'Lista', group: 'structure' },
];

const PREFIXES: Record<'h2' | 'quote' | 'list', string> = {
  h2: '## ',
  quote: '> ',
  list: '- ',
};

const EMPHASIS_PATTERN = /\*\*(\S(?:[^*]*?\S)?)\*\*|\*(\S(?:[^*]*?\S)?)\*/g;

const EMPTY_PRESSED: Record<CommandId, boolean> = {
  bold: false,
  italic: false,
  h2: false,
  quote: false,
  list: false,
};

interface Edit {
  value: string;
  selectionStart: number;
  selectionEnd: number;
}

function lineStart(value: string, index: number): number {
  const newline = value.lastIndexOf('\n', index - 1);
  return newline === -1 ? 0 : newline + 1;
}

function lineEnd(value: string, index: number): number {
  const newline = value.indexOf('\n', index);
  return newline === -1 ? value.length : newline;
}

interface EmphasisMatch {
  marker: '**' | '*';
  start: number;
  innerStart: number;
  innerEnd: number;
  end: number;
}

/** Emphasis spans of one line, with absolute offsets into the whole value. */
function emphasisMatches(line: string, offset: number): EmphasisMatch[] {
  const matches: EmphasisMatch[] = [];

  for (const match of line.matchAll(EMPHASIS_PATTERN)) {
    const start = offset + (match.index ?? 0);
    const marker = match[1] !== undefined ? '**' : '*';
    const inner = match[1] ?? match[2] ?? '';
    matches.push({
      marker,
      start,
      innerStart: start + marker.length,
      innerEnd: start + marker.length + inner.length,
      end: start + match[0].length,
    });
  }

  return matches;
}

function wrappingMatch(
  value: string,
  start: number,
  end: number,
  marker: '**' | '*',
): EmphasisMatch | undefined {
  const line = value.slice(lineStart(value, start), lineEnd(value, Math.max(start, end)));

  return emphasisMatches(line, lineStart(value, start)).find(
    (match) =>
      match.marker === marker &&
      match.innerStart <= start &&
      end <= match.innerEnd,
  );
}

function applyEmphasis(
  value: string,
  start: number,
  end: number,
  marker: '**' | '*',
): Edit {
  const existing = wrappingMatch(value, start, end, marker);

  if (existing) {
    const inner = value.slice(existing.innerStart, existing.innerEnd);
    return {
      value:
        value.slice(0, existing.start) + inner + value.slice(existing.end),
      selectionStart: existing.start,
      selectionEnd: existing.start + inner.length,
    };
  }

  return {
    value: value.slice(0, start) + marker + value.slice(start, end) + marker + value.slice(end),
    selectionStart: start + marker.length,
    selectionEnd: end + marker.length,
  };
}

function applyPrefix(
  value: string,
  start: number,
  end: number,
  prefix: string,
): Edit {
  const from = lineStart(value, start);
  const to = lineEnd(value, Math.max(start, end));
  const block = value.slice(from, to);
  const lines = block.split('\n');
  const filled = lines.filter((line) => line.trim() !== '');
  const alreadyPrefixed = filled.every((line) => line.startsWith(prefix));

  const nextLines = lines.map((line) => {
    if (line.trim() === '') return line;
    return alreadyPrefixed ? line.slice(prefix.length) : prefix + line;
  });
  const nextBlock = nextLines.join('\n');
  const firstDelta = nextLines[0].length - lines[0].length;
  const totalDelta = nextBlock.length - block.length;

  return {
    value: value.slice(0, from) + nextBlock + value.slice(to),
    selectionStart: start + firstDelta,
    selectionEnd: end + totalDelta,
  };
}

function readPressed(
  value: string,
  start: number,
  end: number,
): Record<CommandId, boolean> {
  const from = lineStart(value, start);
  const line = value.slice(from, lineEnd(value, Math.max(start, end)));
  const matches = emphasisMatches(line, from);
  const inside = (marker: '**' | '*') =>
    matches.some(
      (match) =>
        match.marker === marker && match.innerStart <= start && end <= match.innerEnd,
    );

  return {
    bold: inside('**'),
    italic: inside('*'),
    h2: line.startsWith(PREFIXES.h2),
    quote: line.startsWith(PREFIXES.quote),
    list: line.startsWith(PREFIXES.list),
  };
}

interface DescriptionEditorProps {
  id: string;
  name: string;
  value: string;
  onChange: (next: string) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  rows?: number;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
}

/**
 * Description field with a formatting toolbar and a live preview.
 *
 * The toolbar writes the small markdown subset understood by
 * `DescriptionMarkdown` into a plain textarea, so the stored value stays
 * readable text and no HTML ever reaches the public pages.
 */
export function DescriptionEditor({
  id,
  name,
  value,
  onChange,
  textareaRef,
  rows = 8,
  required,
  invalid,
  describedBy,
}: DescriptionEditorProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const pendingSelection = useRef<[number, number] | null>(null);
  const [pressed, setPressed] = useState(EMPTY_PRESSED);
  const [activeIndex, setActiveIndex] = useState(0);
  const nativeFocusGroup =
    typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype;

  const refreshPressed = () => {
    const element = textareaRef.current;
    if (!element) return;
    setPressed(readPressed(value, element.selectionStart, element.selectionEnd));
  };

  useEffect(() => {
    const pending = pendingSelection.current;
    if (!pending) return;
    pendingSelection.current = null;

    const element = textareaRef.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(pending[0], pending[1]);
  }, [value, textareaRef]);

  const runCommand = (id: CommandId) => {
    const element = textareaRef.current;
    if (!element) return;

    const start = element.selectionStart;
    const end = element.selectionEnd;
    const edit =
      id === 'bold' || id === 'italic'
        ? applyEmphasis(value, start, end, id === 'bold' ? '**' : '*')
        : applyPrefix(value, start, end, PREFIXES[id]);

    if (edit.value !== value) {
      onChange(edit.value);
      pendingSelection.current = [edit.selectionStart, edit.selectionEnd];
    } else {
      element.focus();
      element.setSelectionRange(edit.selectionStart, edit.selectionEnd);
    }
    setPressed(readPressed(edit.value, edit.selectionStart, edit.selectionEnd));
  };

  const handleToolbarKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (nativeFocusGroup) return;

    const buttons = Array.from(
      toolbarRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [],
    );
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (current === -1) return;

    let next: number | null = null;
    if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
    else if (event.key === 'ArrowLeft')
      next = (current - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;

    if (next === null) return;
    event.preventDefault();
    buttons[next]?.focus();
    setActiveIndex(next);
  };

  const renderCommand = (command: Command) => {
    const index = COMMANDS.indexOf(command);
    return (
      <button
        key={command.id}
        type="button"
        className="editor__button"
        aria-pressed={pressed[command.id]}
        tabIndex={nativeFocusGroup ? undefined : index === activeIndex ? 0 : -1}
        onFocus={() => setActiveIndex(index)}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => runCommand(command.id)}
      >
        {command.label}
      </button>
    );
  };

  return (
    <div className="editor">
      <div
        ref={toolbarRef}
        role="toolbar"
        aria-label="Formato de la descripción"
        aria-controls={id}
        className="editor__toolbar"
        onKeyDown={handleToolbarKeyDown}
        {...{ focusgroup: 'toolbar wrap' }}
      >
        <div role="group" aria-label="Énfasis" className="editor__group">
          {COMMANDS.filter((command) => command.group === 'emphasis').map(
            renderCommand,
          )}
        </div>
        <span
          role="separator"
          aria-orientation="vertical"
          className="editor__separator"
        />
        <div role="group" aria-label="Estructura" className="editor__group">
          {COMMANDS.filter((command) => command.group === 'structure').map(
            renderCommand,
          )}
        </div>
      </div>

      <textarea
        id={id}
        ref={textareaRef}
        className="field__input editor__input"
        name={name}
        rows={rows}
        required={required}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onSelect={refreshPressed}
        onKeyUp={refreshPressed}
        onClick={refreshPressed}
      />

      <section className="editor__preview" aria-label="Vista previa">
        <p className="editor__preview-title">Vista previa</p>
        {value.trim() === '' ? (
          <p className="editor__preview-empty">
            Escribí la descripción y acá vas a ver cómo queda.
          </p>
        ) : (
          <DescriptionMarkdown text={value} className="detail__desc" />
        )}
      </section>
    </div>
  );
}
