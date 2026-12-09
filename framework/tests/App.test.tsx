import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import App from '../src/App';

afterEach(cleanup);

it('показывает название формы', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Форма авторизации' })).toBeTruthy();
});
