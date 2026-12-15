import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StorefrontError, reviewErrorMessage, type ReviewForm as ReviewFormData } from '../lib/storefront';
import { ReviewForm } from './review-form';

const form = (changes: Partial<ReviewFormData> = {}): ReviewFormData => ({ store: { name: 'Casa del Raro', slug: 'casadelraro' }, reference: '3F2A9C10', canReview: true, review: null, ...changes });
const save = () => Promise.resolve(form());

describe('ReviewForm', () => {
  it('offers five labelled stars, an optional comment and the send button', () => {
    const html = renderToStaticMarkup(<ReviewForm form={form()} save={save} />);
    expect(html.match(/type="radio"/g)).toHaveLength(5);
    expect(html).toContain('aria-label="1 estrela: Ruim"');
    expect(html).toContain('aria-label="5 estrelas: Excelente"');
    expect(html).toContain('maxLength="1000"');
    expect(html).toContain('Enviar avaliação');
  });

  it('shows the earlier review and offers to update it, escaping what was written', () => {
    const html = renderToStaticMarkup(<ReviewForm form={form({ review: { rating: 4, comment: '<img src=x onerror="alert(1)">', updatedAt: 'x' } })} save={save} />);
    expect(html).toContain('Atualizar avaliação');
    expect(html).not.toContain('<img');
  });

  it('does not offer the form before the delivery', () => {
    const html = renderToStaticMarkup(<ReviewForm form={form({ canReview: false })} save={save} />);
    expect(html).toContain('depois que ele for entregue');
    expect(html).not.toContain('type="radio"');
  });
});

describe('reviewErrorMessage', () => {
  it('says what went wrong in Portuguese', () => {
    expect(reviewErrorMessage(new StorefrontError(422, 'business_rule_violation', 'x'))).toMatch(/depois que ele for entregue/);
    expect(reviewErrorMessage(new StorefrontError(400, 'validation_error', 'x'))).toMatch(/1 a 5 estrelas/);
    expect(reviewErrorMessage(new StorefrontError(429, 'rate_limited', 'x'))).toMatch(/Muitas tentativas/);
    expect(reviewErrorMessage(new Error('boom'))).toBe('Algo deu errado. Tente novamente.');
  });
});
