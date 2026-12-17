import { theme } from 'antd';
import styles from './Main.module.css';

export const MainPage = () => {
  const { token } = theme.useToken();

  return (
    <main className={styles.page} lang="ru" style={{ color: token.colorText }}>
      <h1 className={styles.title}>Шаблон микрофронтенда</h1>
      <p className={styles.description} style={{ color: token.colorTextSecondary }}>
        Стартовая страница приложения.
      </p>
    </main>
  );
};
