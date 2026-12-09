type FieldErrors = {
  login: string;
  password: string;
};

export function checkFields(login: string, password: string): FieldErrors {
  const errors: FieldErrors = { login: '', password: '' };

  if (login.length < 3) {
    errors.login = 'Логин должен содержать не менее 3 символов.';
  }
  if (password.length < 6) {
    errors.password = 'Пароль должен содержать не менее 6 символов.';
  }

  return errors;
}

export function checkCredentials(login: string, password: string): boolean {
  return login === 'student' && password === 'demo1234';
}
