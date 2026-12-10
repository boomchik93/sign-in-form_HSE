import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import LoginField from './LoginField';
import { checkCredentials, checkFields } from './validation';

function LoginForm() {
  const [login, setLogin] = useState(() => localStorage.getItem('savedLogin') || '');
  const [password, setPassword] = useState(() => {
    if (localStorage.getItem('savedDemoPassword') === 'demo1234') return 'demo1234';
    return '';
  });
  const [remember, setRemember] = useState(() => Boolean(localStorage.getItem('savedLogin')));
  const [loginError, setLoginError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [message, setMessage] = useState('');
  const [notification, setNotification] = useState('');
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [notificationNumber, setNotificationNumber] = useState(0);
  const notificationTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(notificationTimer.current);
  }, []);

  function hideNotification() {
    window.clearTimeout(notificationTimer.current);
    setNotificationVisible(false);
  }

  function showNotification(text: string) {
    window.clearTimeout(notificationTimer.current);
    setNotification(text);
    setNotificationNumber((number) => number + 1);
    setNotificationVisible(true);
    notificationTimer.current = window.setTimeout(() => setNotificationVisible(false), 5000);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    hideNotification();
    setLoginError('');
    setPasswordError('');

    const loginValue = login.trim();
    const errors = checkFields(loginValue, password);
    if (errors.login || errors.password) {
      setLoginError(errors.login);
      setPasswordError(errors.password);
      showNotification((errors.login + ' ' + errors.password).trim());
      if (errors.login) document.getElementById('login')?.focus();
      else document.getElementById('password')?.focus();
      return;
    }

    if (!checkCredentials(loginValue, password)) {
      setLoginError('Неверный логин или пароль.');
      setPasswordError('Проверьте логин и пароль.');
      showNotification('Неверный логин или пароль.');
      document.getElementById('login')?.focus();
      return;
    }

    if (remember) {
      localStorage.setItem('savedLogin', loginValue);
      localStorage.setItem('savedDemoPassword', 'demo1234');
    } else {
      localStorage.removeItem('savedLogin');
      localStorage.removeItem('savedDemoPassword');
    }
    setMessage('Учебный вход выполнен. Настоящая сессия не создаётся.');
    setPassword('');
  }

  function changeRemember(checked: boolean) {
    setRemember(checked);
    if (!checked) {
      localStorage.removeItem('savedLogin');
      localStorage.removeItem('savedDemoPassword');
    }
  }

  function showSocialMessage() {
    setMessage('Вход через соцсети не подключён: это учебная форма.');
  }

  return (
    <>
      <div
        key={notificationNumber}
        className={'notification' + (notificationVisible ? ' is-visible' : '')}
        role="alert"
        aria-atomic="true"
      >
        <span id="notification-text">{notification}</span>
      </div>
      <main>
        <h2>Вход в аккаунт</h2>
        <form className="login-form" noValidate onSubmit={handleSubmit}>
          <fieldset>
            <legend>Войти через социальную сеть:</legend>
            <div className="social-buttons">
              <button type="button" className="social-button" onClick={showSocialMessage}>
                Войти через Google
              </button>
              <button type="button" className="social-button" onClick={showSocialMessage}>
                Войти через VK
              </button>
            </div>
          </fieldset>
          <p>Или введите логин и пароль. Оба поля обязательны.</p>
          <LoginField
            id="login"
            label="Логин"
            value={login}
            error={loginError}
            onChange={setLogin}
          />
          <LoginField
            id="password"
            label="Пароль"
            value={password}
            error={passwordError}
            onChange={setPassword}
          />
          <p>
            <input
              type="checkbox"
              id="remember"
              name="remember"
              aria-describedby="remember-note"
              checked={remember}
              onChange={(event) => changeRemember(event.target.checked)}
            />
            <label htmlFor="remember">Сохранять сессию</label>
            <small id="remember-note">
              Сохраняются только учебные логин и пароль. Настоящая сессия не создаётся.
            </small>
          </p>
          <button type="submit">Войти</button>
          <p id="message" role="status" aria-live="polite">
            {message}
          </p>
        </form>
      </main>
    </>
  );
}

export default LoginForm;
