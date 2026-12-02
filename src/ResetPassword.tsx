import { useState } from 'react';
import { updateUser } from '@netlify/identity';

export function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 8) {
      setMessage('Пароль должен содержать минимум 8 символов.');
      return;
    }

    if (password !== confirm) {
      setMessage('Пароли не совпадают.');
      return;
    }

    setLoading(true);

    try {
      await updateUser({ password });
      setMessage('Пароль успешно изменён! Теперь можно войти в AppDock.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Ошибка смены пароля.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="card">
      <h2>Новый пароль</h2>
      <form onSubmit={savePassword}>
        <p>Придумай новый пароль для AppDock.</p>
        <input
          type="password"
          placeholder="Новый пароль"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Повтори новый пароль"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Сохраняю...' : 'Сохранить пароль'}
        </button>
      </form>
      <p>{message}</p>
    </section>
  );
}
