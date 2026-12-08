const form = document.querySelector('.login-form');
const login = document.querySelector('#login');
const password = document.querySelector('#password');
const remember = document.querySelector('#remember');
const loginError = document.querySelector('#login-error');
const passwordError = document.querySelector('#password-error');
const message = document.querySelector('#message');
const socialButtons = document.querySelectorAll('.social-button');
const notification = document.querySelector('.notification');
const notificationText = document.querySelector('#notification-text');
let notificationTimer;

function hideNotification() {
  clearTimeout(notificationTimer);
  notification.classList.remove('is-visible');
}

function showNotification(text) {
  hideNotification();
  notificationText.textContent = text;
  notification.offsetWidth;
  notification.classList.add('is-visible');
  notificationTimer = setTimeout(hideNotification, 5000);
}

const savedLogin = localStorage.getItem('savedLogin');

if (savedLogin) {
  login.value = savedLogin;
  remember.checked = true;
}

if (localStorage.getItem('savedDemoPassword') === 'demo1234') {
  password.value = 'demo1234';
}

function showError(input, errorElement, text) {
  errorElement.textContent = text;
  input.setAttribute('aria-invalid', 'true');
}

function clearError(input, errorElement) {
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
  if (loginValue.length < 3 || passwordValue.length < 6) {
    if (loginValue.length < 3) {
      showError(login, loginError, 'Логин должен содержать не менее 3 символов.');
    }

    if (passwordValue.length < 6) {
      showError(password, passwordError, 'Пароль должен содержать не менее 6 символов.');
    }

    showNotification((loginError.textContent + ' ' + passwordError.textContent).trim());

    if (loginValue.length < 3) {
      login.focus();
    } else {
      password.focus();
    }
    return;
  }

  if (loginValue !== 'student' || passwordValue !== 'demo1234') {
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

const themeButton = document.querySelector('#theme-button');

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

const binaryBackground = document.querySelector('.binary-background');
const binaryCanvas = document.createElement('canvas');
binaryCanvas.className = 'binary-canvas';
binaryBackground.appendChild(binaryCanvas);

function createBinaryBackground() {
  const width = window.innerWidth;
  const rowHeight = 15;
  const patternHeight = Math.ceil(window.innerHeight / rowHeight) * rowHeight;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const context = binaryCanvas.getContext('2d');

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
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(createBinaryBackground, 150);
});
