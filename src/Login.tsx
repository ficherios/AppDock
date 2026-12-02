import { useState } from 'react';
import { login } from '@netlify/identity';
import { useNavigate } from 'react-router-dom';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setNotice('');

    try {
      await login(email.trim(), password);
      navigate('/admin');
    } catch {
      setNotice('Не удалось войти. Проверь email и пароль.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-panel" style={{ maxWidth: 440, margin: '60px auto' }}>
        <h1>Вход администратора</h1>
        <p className="field-hint">Войди в AppDock, чтобы управлять каталогом.</p>

        <form className="admin-form" onSubmit={handleLogin}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <label>
            Пароль
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Входим…' : 'Войти'}
          </button>

          {notice && <p className="msg" role="alert">{notice}</p>}
        </form>
      </div>
    </section>
  );
}