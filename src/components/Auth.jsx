
import { useState } from 'react';

import { registerUser, loginUser } from '../http.js';

export default function Auth({ onAuthSuccess }) {
  const [modoRegistro, setModoRegistro] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setCargando(true);

    try {
      if (modoRegistro) {
        await registerUser(email, password);
      }

      await loginUser(email, password);

      onAuthSuccess();
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  }

  function cambiarModo() {
    setModoRegistro((modoAnterior) => !modoAnterior);
    setError('');
  }

  return (
    <section className="auth-container">
      <h2>
        {modoRegistro ? 'Create an account' : 'Welcome back'}
      </h2>

      <form onSubmit={handleSubmit}>
        <div className="auth-control">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="auth-control">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength="6"
            required
          />
        </div>

        {error && (
          <p className="auth-error">
            {error}
          </p>
        )}

        <button className="button" type="submit" disabled={cargando}>
          {cargando
            ? 'Please wait...'
            : modoRegistro
              ? 'Register'
              : 'Login'}
        </button>
      </form>

      <p className="auth-switch">
        {modoRegistro
          ? 'Already have an account?'
          : "Don't have an account?"}

        <button
          type="button"
          className="button-text"
          onClick={cambiarModo}
        >
          {modoRegistro ? 'Login' : 'Register'}
        </button>
      </p>
    </section>
  );
}
