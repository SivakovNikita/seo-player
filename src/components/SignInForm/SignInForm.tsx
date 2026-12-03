import { useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/router';
import { useState } from 'react';
import styles from './SignInForm.module.scss';

const SignInForm = () => {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.target);

    const email = String(formData.get('email')) ?? '';
    const password = String(formData.get('password')) ?? '';

    if (!isLoaded || !signIn) {
      console.error('Clerk is not loaded yet');
      return;
    }

    try {
      const result = await signIn.create({
        identifier: email,
        password,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        router.push('/admin');
      } else {
        console.log('Additional steps required', result);
        setError(`Требуется доп. шаг входа: ${result.status}`);
      }
    } catch (error) {
      const first = error?.errors?.[0];
      const text = first?.longMessage || first?.message || error?.message || 'Неизвестная ошибка';
      const code = first?.code ? ` [${first.code}]` : '';
      console.error('Sign-in error:', error);
      const shown = JSON.stringify(email).replace(/[^\x00-\x7F]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
      setError(`Ошибка входа: ${text}${code}. Введено: ${shown} (длина ${email.length})`);
    }
  };

  return (
    <div className={styles.form_container}>
      <div className={styles.form_wrapper}>
        <h1 className={styles.form_header}>Вход в админ. панель</h1>
        <br></br>
        <form onSubmit={handleSubmit} className={styles.signin_form}>
          <div className={styles.input_wrapper}>
            <label htmlFor="email">Почтовый адрес</label>
            <input
              className={styles.signin_input}
              id="email"
              name="email"
              placeholder="admin@zvuk.com"
              type="email"
              required
            />
          </div>

          <label htmlFor="password">Пароль</label>
          <input
            className={styles.signin_input}
            id="password"
            name="password"
            placeholder="password"
            type="password"
            required
          />
          {error && (
            <p role="alert" style={{ color: '#c00', margin: '12px 0' }}>
              {error}
            </p>
          )}
          <button className={styles.button} type="submit">
            Войти
          </button>
        </form>
      </div>
    </div>
  );
};

export default SignInForm;
