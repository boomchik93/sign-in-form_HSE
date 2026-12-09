import { describe, expect, it } from 'vitest';
import { checkCredentials, checkFields } from '../src/validation';

describe('проверка полей', () => {
  it('показывает ошибки для коротких значений', () => {
    const errors = checkFields('ab', '12345');
    expect(errors.login).not.toBe('');
    expect(errors.password).not.toBe('');
  });

  it('принимает значения нужной длины', () => {
    expect(checkFields('abc', '123456')).toEqual({ login: '', password: '' });
  });

  it('проверяет поля независимо', () => {
    expect(checkFields('abc', '').password).not.toBe('');
    expect(checkFields('', '123456').login).not.toBe('');
    expect(checkFields('abc', '').login).toBe('');
    expect(checkFields('', '123456').password).toBe('');
  });
});

describe('учебный вход', () => {
  it('принимает тестовую пару', () => {
    expect(checkCredentials('student', 'demo1234')).toBe(true);
  });

  it('отклоняет неправильный логин и пароль', () => {
    expect(checkCredentials('guest', 'demo1234')).toBe(false);
    expect(checkCredentials('student', 'wrong123')).toBe(false);
  });
});
