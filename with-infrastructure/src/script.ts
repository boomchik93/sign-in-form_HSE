import { checkFields, checkCredentials } from './validation';

function findElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error('Элемент не найден: ' + selector);
  }
  return element;
}

const form = findElement<HTMLFormElement>('.login-form');
const login = findElement<HTMLInputElement>('#login');
const password = findElement<HTMLInputElement>('#password');
const remember = findElement<HTMLInputElement>('#remember');
const loginError = findElement<HTMLElement>('#login-error');
const passwordError = findElement<HTMLElement>('#password-error');
const message = findElement<HTMLElement>('#message');
const socialButtons = document.querySelectorAll<HTMLButtonElement>('.social-button');
const notification = findElement<HTMLElement>('.notification');
const notificationText = findElement<HTMLElement>('#notification-text');
let notificationTimer: number;

function hideNotification() {
  window.clearTimeout(notificationTimer);
  notification.classList.remove('is-visible');
}

function showNotification(text: string) {
  hideNotification();
  notificationText.textContent = text;
  void notification.offsetWidth;
  notification.classList.add('is-visible');
  notificationTimer = window.setTimeout(hideNotification, 5000);
}

const savedLogin = localStorage.getItem('savedLogin');

if (savedLogin) {
  login.value = savedLogin;
  remember.checked = true;
}

if (localStorage.getItem('savedDemoPassword') === 'demo1234') {
  password.value = 'demo1234';
}

function showError(input: HTMLInputElement, errorElement: HTMLElement, text: string) {
  errorElement.textContent = text;
  input.setAttribute('aria-invalid', 'true');
}

function clearError(input: HTMLInputElement, errorElement: HTMLElement) {
  errorElement.textContent = '';
  input.removeAttribute('aria-invalid');
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  message.textContent = '';
  hideNotification();
  clearError(login, loginError);
  clearError(password, passwordError);

  const loginValue = login.value.trim();
  const passwordValue = password.value;
  const errors = checkFields(loginValue, passwordValue);
  if (errors.login || errors.password) {
    if (errors.login) {
      showError(login, loginError, errors.login);
    }
    if (errors.password) {
      showError(password, passwordError, errors.password);
    }

    showNotification((errors.login + ' ' + errors.password).trim());
    if (errors.login) {
      login.focus();
    } else {
      password.focus();
    }
    return;
  }

  if (!checkCredentials(loginValue, passwordValue)) {
    showError(login, loginError, 'Неверный логин или пароль.');
    showError(password, passwordError, 'Проверьте логин и пароль.');
    showNotification('Неверный логин или пароль.');
    login.focus();
    return;
  }

  if (remember.checked) {
    localStorage.setItem('savedLogin', loginValue);
    localStorage.setItem('savedDemoPassword', 'demo1234');
  } else {
    localStorage.removeItem('savedLogin');
    localStorage.removeItem('savedDemoPassword');
  }

  message.textContent = 'Учебный вход выполнен. Настоящая сессия не создаётся.';
  password.value = '';
});

remember.addEventListener('change', () => {
  if (!remember.checked) {
    localStorage.removeItem('savedLogin');
    localStorage.removeItem('savedDemoPassword');
  }
});

socialButtons.forEach((button) => {
  button.addEventListener('click', () => {
    message.textContent = 'Вход через соцсети не подключён: это учебная форма.';
  });
});

const themeButton = findElement<HTMLButtonElement>('#theme-button');

if (localStorage.getItem('theme') === 'light') {
  document.body.classList.add('light-theme');
  themeButton.textContent = 'Тёмная тема';
}

themeButton.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');

  if (document.body.classList.contains('light-theme')) {
    themeButton.textContent = 'Тёмная тема';
    localStorage.setItem('theme', 'light');
  } else {
    themeButton.textContent = 'Светлая тема';
    localStorage.setItem('theme', 'dark');
  }

  createBinaryBackground();
});

const binaryBackground = findElement<HTMLElement>('.binary-background');
const binaryCanvas = document.createElement('canvas');
binaryCanvas.className = 'binary-canvas';
binaryBackground.appendChild(binaryCanvas);

function createBinaryBackground() {
  const width = window.innerWidth;
  const rowHeight = 15;
  const patternHeight = Math.ceil(window.innerHeight / rowHeight) * rowHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const context = binaryCanvas.getContext('2d');
  if (!context) {
    return;
  }

  binaryCanvas.width = width * scale;
  binaryCanvas.height = patternHeight * 2 * scale;
  binaryCanvas.style.width = width + 'px';
  binaryCanvas.style.height = patternHeight * 2 + 'px';
  context.scale(scale, scale);
  context.font = '11px monospace';
  context.textBaseline = 'top';

  let colors = ['#34495c', '#7893a9', '#c4e6f4'];
  if (document.body.classList.contains('light-theme')) {
    colors = ['#c8cdd1', '#929fa9', '#475e6d'];
  }
  const columnWidth = context.measureText('0').width;

  for (let x = 0; x < width; x += columnWidth) {
    for (let y = 0; y < patternHeight; y += rowHeight) {
      let digit = '0';
      if (Math.random() < 0.5) {
        digit = '1';
      }
      const brightness = Math.random();
      let level = 0;

      if (brightness > 0.9) {
        level = 2;
      } else if (brightness > 0.55) {
        level = 1;
      }

      context.fillStyle = colors[level];
      context.fillText(digit, x, y);
      context.fillText(digit, x, y + patternHeight);
    }
  }
}

createBinaryBackground();
let resizeTimer: number;
window.addEventListener('resize', () => {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(createBinaryBackground, 150);
});
