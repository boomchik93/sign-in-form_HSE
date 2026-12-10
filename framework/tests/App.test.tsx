import { cleanup, fireEvent, render, screen, act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => null);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function fillForm(login: string, password: string) {
  fireEvent.change(screen.getByLabelText('Логин'), { target: { value: login } });
  fireEvent.change(screen.getByLabelText('Пароль'), { target: { value: password } });
}

describe('форма авторизации', () => {
  it('показывает ошибки для пустых полей и ставит фокус на логин', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(screen.getByRole('alert').textContent).toContain('Логин должен');
    expect(screen.getByRole('alert').textContent).toContain('Пароль должен');
    expect(screen.getByLabelText('Логин').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(screen.getByLabelText('Логин'));
  });

  it('сообщает о неверной комбинации', () => {
    render(<App />);
    fillForm('student', 'wrong123');
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(screen.getByRole('alert').textContent).toContain('Неверный логин или пароль');
  });

  it('выполняет учебный вход с правильной парой', () => {
    render(<App />);
    fillForm('student', 'demo1234');
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(screen.getByRole('status').textContent).toContain('Учебный вход выполнен');
    expect((screen.getByLabelText('Пароль') as HTMLInputElement).value).toBe('');
    expect(localStorage.getItem('savedLogin')).toBeNull();
  });

  it('сохраняет и восстанавливает тестовую пару и удаляет её при снятии галочки', () => {
    const first = render(<App />);
    fillForm('student', 'demo1234');
    fireEvent.click(screen.getByLabelText('Сохранять сессию'));
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(localStorage.getItem('savedLogin')).toBe('student');
    expect(localStorage.getItem('savedDemoPassword')).toBe('demo1234');
    first.unmount();

    render(<App />);
    expect((screen.getByLabelText('Логин') as HTMLInputElement).value).toBe('student');
    expect((screen.getByLabelText('Пароль') as HTMLInputElement).value).toBe('demo1234');
    fireEvent.click(screen.getByLabelText('Сохранять сессию'));
    expect(localStorage.getItem('savedLogin')).toBeNull();
    expect(localStorage.getItem('savedDemoPassword')).toBeNull();
  });

  it('переключает и запоминает тему', () => {
    const first = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Светлая тема' }));
    expect(document.body.classList.contains('light-theme')).toBe(true);
    expect(localStorage.getItem('theme')).toBe('light');
    first.unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Тёмная тема' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Тёмная тема' }));
    expect(document.body.classList.contains('light-theme')).toBe(false);
  });

  it('объясняет, что вход через соцсети не подключён', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Войти через Google' }));
    expect(screen.getByRole('status').textContent).toContain('не подключён');
    fireEvent.click(screen.getByRole('button', { name: 'Войти через VK' }));
    expect(screen.getByRole('status').textContent).toContain('не подключён');
  });

  it('запускает таймер заново при повторной ошибке', () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    act(() => vi.advanceTimersByTime(3000));
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole('alert').classList.contains('is-visible')).toBe(true);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('alert').classList.contains('is-visible')).toBe(false);
  });

  it('скрывает уведомление через пять секунд', () => {
    vi.useFakeTimers();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    expect(screen.getByRole('alert')).toBeTruthy();
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('alert').classList.contains('is-visible')).toBe(false);
  });
});
