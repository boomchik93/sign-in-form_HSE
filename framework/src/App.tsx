import { useEffect, useState } from 'react';
import Background from './Background';
import LoginForm from './LoginForm';
import './style.css';

function App() {
  const [isLight, setIsLight] = useState(() => localStorage.getItem('theme') === 'light');

  useEffect(() => {
    document.body.classList.toggle('light-theme', isLight);
    return () => document.body.classList.remove('light-theme');
  }, [isLight]);

  function changeTheme() {
    const nextTheme = !isLight;
    setIsLight(nextTheme);
    localStorage.setItem('theme', nextTheme ? 'light' : 'dark');
  }

  return (
    <>
      <Background isLight={isLight} />
      <header>
        <h1>Форма авторизации</h1>
        <button type="button" id="theme-button" onClick={changeTheme}>
          {isLight ? 'Тёмная тема' : 'Светлая тема'}
        </button>
      </header>
      <LoginForm />
      <footer>
        <p>Форма авторизации</p>
      </footer>
    </>
  );
}

export default App;
