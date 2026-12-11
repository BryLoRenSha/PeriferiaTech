import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { descriptionToPlainText, DescriptionMarkdown } from './markdown';

function renderText(text: string) {
  return render(<DescriptionMarkdown text={text} />).container;
}

describe('DescriptionMarkdown', () => {
  it('renders plain text as a paragraph', () => {
    const container = renderText('Sensor ultraligero');

    expect(container.querySelector('p')?.textContent).toBe('Sensor ultraligero');
  });

  it('keeps single line breaks inside a paragraph', () => {
    const container = renderText('Peso: 49 g\nSensor: PAW3395');

    expect(container.querySelector('p')?.textContent).toBe(
      'Peso: 49 g\nSensor: PAW3395',
    );
  });

  it('splits paragraphs on a blank line', () => {
    const container = renderText('Primer párrafo\n\nSegundo párrafo');

    const paragraphs = container.querySelectorAll('p');
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0].textContent).toBe('Primer párrafo');
    expect(paragraphs[1].textContent).toBe('Segundo párrafo');
  });

  it('renders **text** as strong and *text* as em', () => {
    const container = renderText('**Negrita** y *cursiva*');

    expect(container.querySelector('strong')?.textContent).toBe('Negrita');
    expect(container.querySelector('em')?.textContent).toBe('cursiva');
  });

  it('leaves an unmatched marker literal', () => {
    const container = renderText('2 * 3 = 6 y **suelto');

    expect(container.textContent).toBe('2 * 3 = 6 y **suelto');
    expect(container.querySelector('strong')).toBeNull();
    expect(container.querySelector('em')).toBeNull();
  });

  it('renders ## as a level-2 heading and ### as level-3', () => {
    const container = renderText('## Especificaciones\n### Peso');

    expect(container.querySelector('h2')?.textContent).toBe('Especificaciones');
    expect(container.querySelector('h3')?.textContent).toBe('Peso');
  });

  it('renders consecutive > lines as a blockquote', () => {
    const container = renderText('> Garantía de 6 meses\n> Envío gratis');

    const quote = container.querySelector('blockquote');
    expect(quote?.textContent).toContain('Garantía de 6 meses');
    expect(quote?.textContent).toContain('Envío gratis');
  });

  it('renders consecutive - lines as a list', () => {
    const container = renderText('- Sensor PAW3395\n- 49 gramos');

    const items = container.querySelectorAll('li');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toBe('Sensor PAW3395');
    expect(items[1].textContent).toBe('49 gramos');
  });

  it('never interprets HTML from the description', () => {
    const container = renderText('<img src=x onerror="alert(1)"> **ok**');

    expect(container.querySelector('img')).toBeNull();
    expect(container.textContent).toContain('<img src=x onerror="alert(1)">');
    expect(container.querySelector('strong')?.textContent).toBe('ok');
  });

  it('accepts a className for the wrapping element', () => {
    const { container } = render(
      <DescriptionMarkdown text="Hola" className="detail__desc" />,
    );

    expect(container.firstElementChild?.className).toContain('detail__desc');
  });
});

describe('descriptionToPlainText', () => {
  it('strips the markup and collapses everything into one line', () => {
    const text = '## Especificaciones\n**Sensor** PAW3395\n- Peso 49 g\n\n> Nota';

    expect(descriptionToPlainText(text)).toBe(
      'Especificaciones Sensor PAW3395 Peso 49 g Nota',
    );
  });

  it('returns an empty string for blank input', () => {
    expect(descriptionToPlainText('   \n\n  ')).toBe('');
  });
});
