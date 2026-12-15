import { Alert, Button, Card, Form, Input, theme } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { RouteUrl } from '@/shared/routes';
import styles from './Main.module.css';

type SignInValues = {
  email: string;
  password: string;
};

export const MainPage = () => {
  const { token } = theme.useToken();
  const [showSignInNotice, setShowSignInNotice] = useState(false);

  return (
    <main className={styles.page} lang="ru">
      <div className={styles.content}>
        <header className={styles.welcome}>
          <h1 className={styles.title}>Добро пожаловать!</h1>
          <p className={styles.description} style={{ color: token.colorTextSecondary }}>
            Здесь будет социальная сеть, где можно общаться с друзьями, знакомиться с новыми людьми
            и делиться новостями.
          </p>
        </header>

        <Card
          title={
            <h2 className={styles.formTitle} id="auth-sign-in-title">
              Вход в аккаунт
            </h2>
          }
          style={{ boxShadow: token.boxShadowSecondary }}
        >
          <Form<SignInValues>
            name="auth-sign-in"
            aria-labelledby="auth-sign-in-title"
            layout="vertical"
            size="large"
            requiredMark={false}
            scrollToFirstError={{ focus: true }}
            noValidate
            onFinish={() => setShowSignInNotice(true)}
            onValuesChange={() => setShowSignInNotice(false)}
          >
            <Form.Item<SignInValues>
              label="Электронная почта"
              name="email"
              rules={[
                { required: true, whitespace: true, message: 'Введите электронную почту' },
                { type: 'email', message: 'Введите почту в формате name@example.com' },
              ]}
              validateFirst
            >
              <Input type="email" autoComplete="username" />
            </Form.Item>

            <Form.Item<SignInValues>
              label="Пароль"
              name="password"
              rules={[
                { required: true, message: 'Введите пароль' },
                { min: 6, max: 128, message: 'Пароль должен содержать от 6 до 128 символов' },
              ]}
              validateFirst
            >
              <Input type="password" autoComplete="current-password" />
            </Form.Item>

            <Button type="primary" htmlType="submit" block>
              Войти
            </Button>

            {showSignInNotice && (
              <Alert className={styles.notice} type="info" title="Вход пока недоступен" showIcon />
            )}
          </Form>
        </Card>

        <Link
          className={styles.registerLink}
          to={RouteUrl.register}
          style={{ color: token.colorLink }}
        >
          Зарегистрироваться
        </Link>
      </div>
    </main>
  );
};
