import { fireEvent, render, screen, within } from '@testing-library/react';
import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DescriptionEditor } from './DescriptionEditor';

function Harness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  return (
    <DescriptionEditor
      id="product-description"
      name="description"
      value={value}
      onChange={setValue}
      textareaRef={textareaRef}
    />
  );
}

function setup(initial = '') {
  render(<Harness initial={initial} />);
  const textarea = document.querySelector<HTMLTextAreaElement>('textarea');
  if (!textarea) throw new Error('textarea not rendered');
  return textarea;
}

function placeCaret(textarea: HTMLTextAreaElement, start: number, end = start) {
  textarea.focus();
  textarea.setSelectionRange(start, end);
  fireEvent.select(textarea);
}

function toolbar() {
  return screen.getByRole('toolbar', { name: /formato/i });
}

describe('DescriptionEditor', () => {
  it('exposes a labelled toolbar with the five formatting commands', () => {
    setup();

    const bar = toolbar();
    expect(bar).toHaveAttribute('role', 'toolbar');
    for (const label of ['Negrita', 'Cursiva', 'Título', 'Nota', 'Lista']) {
      expect(within(bar).getByRole('button', { name: label })).toHaveAttribute(
        'type',
        'button',
      );
    }
  });

  it('wraps the selected text in bold markers', () => {
    const textarea = setup('Sensor PAW3395');
    placeCaret(textarea, 0, 6);

    fireEvent.click(screen.getByRole('button', { name: 'Negrita' }));

    expect(textarea.value).toBe('**Sensor** PAW3395');
  });

  it('removes the markers when the caret is already inside bold text', () => {
    const textarea = setup('**Sensor** PAW3395');
    placeCaret(textarea, 4);

    fireEvent.click(screen.getByRole('button', { name: 'Negrita' }));

    expect(textarea.value).toBe('Sensor PAW3395');
  });

  it('leaves the caret between the markers when nothing is selected', () => {
    const textarea = setup('');
    placeCaret(textarea, 0);

    fireEvent.click(screen.getByRole('button', { name: 'Negrita' }));

    expect(textarea.value).toBe('****');
    expect(textarea.selectionStart).toBe(2);
    expect(textarea.selectionEnd).toBe(2);
  });

  it('toggles the ## prefix on the caret line', () => {
    const textarea = setup('Especificaciones');
    placeCaret(textarea, 0);

    fireEvent.click(screen.getByRole('button', { name: 'Título' }));
    expect(textarea.value).toBe('## Especificaciones');

    fireEvent.click(screen.getByRole('button', { name: 'Título' }));
    expect(textarea.value).toBe('Especificaciones');
  });

  it('prefixes quote lines with > and list lines with -', () => {
    const textarea = setup('Garantía de 6 meses');
    placeCaret(textarea, 0);

    fireEvent.click(screen.getByRole('button', { name: 'Nota' }));
    expect(textarea.value).toBe('> Garantía de 6 meses');

    fireEvent.click(screen.getByRole('button', { name: 'Lista' }));
    expect(textarea.value).toBe('- > Garantía de 6 meses');
  });

  it('mirrors the caret state in aria-pressed', () => {
    const textarea = setup('**Sensor** PAW3395');
    placeCaret(textarea, 4);

    expect(screen.getByRole('button', { name: 'Negrita' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Cursiva' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('is a single tab stop and moves focus with the arrow keys', () => {
    setup();
    const buttons = within(toolbar()).getAllByRole('button');

    expect(buttons[0]).toHaveAttribute('tabindex', '0');
    expect(buttons[1]).toHaveAttribute('tabindex', '-1');

    buttons[0].focus();
    fireEvent.keyDown(toolbar(), { key: 'ArrowRight' });

    expect(document.activeElement).toBe(buttons[1]);
    expect(buttons[1]).toHaveAttribute('tabindex', '0');
    expect(buttons[0]).toHaveAttribute('tabindex', '-1');
  });

  it('previews the formatted description below the toolbar', () => {
    const textarea = setup('**Hola**');
    placeCaret(textarea, 0);

    const preview = screen.getByRole('region', { name: /vista previa/i });
    expect(preview.querySelector('strong')?.textContent).toBe('Hola');
  });
});
