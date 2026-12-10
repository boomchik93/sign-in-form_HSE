type LoginFieldProps = {
  id: 'login' | 'password';
  label: string;
  value: string;
  error: string;
  onChange: (value: string) => void;
};

function LoginField({ id, label, value, error, onChange }: LoginFieldProps) {
  return (
    <p>
      <label htmlFor={id}>{label}</label>
      <input
        type={id === 'password' ? 'password' : 'text'}
        id={id}
        name={id}
        autoComplete={id === 'password' ? 'current-password' : 'username'}
        placeholder={id === 'password' ? 'Введите пароль' : 'Введите логин'}
        aria-describedby={id + '-error'}
        aria-invalid={error ? 'true' : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
      />
      <span id={id + '-error'} className="error">
        {error}
      </span>
    </p>
  );
}

export default LoginField;
