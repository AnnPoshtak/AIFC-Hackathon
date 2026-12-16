import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Loader2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { api } from '../api/client';

const HERO_IMAGE_URL = '/auth.png';

const GoogleIcon = () => (
  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.05 21.2 7.24 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.02C.37 7.47 0 8.93 0 10.48s.37 3.01 1.02 4.3l4.01-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.02 6.82l4.01 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
    />
  </svg>
);

export const AuthPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('cq_token');
    if (token) {
      navigate('/home', { replace: true });
    }
  }, [navigate]);

  const handleGoogleSuccess = async (response) => {
    if (!response.credential) {
      setError('Google не повернув токен доступу');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data } = await api.post('/api/auth/google', {
        credential: response.credential,
      });

      localStorage.setItem('cq_token', data.token);
      localStorage.setItem('cq_user', JSON.stringify(data.user));

      navigate('/home', { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.detail || 'Не вдалося увійти. Спробуй ще раз.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-[100dvh] bg-background text-foreground antialiased selection:bg-primary selection:text-white lg:grid-cols-12">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-14 sm:py-10 lg:col-span-6 lg:px-20 xl:px-24">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-foreground text-white shadow-xs">
              <Compass className="h-4 w-4" />
            </span>
            <span>CityQuest</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>На головну</span>
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-sm py-8 lg:py-12">
          <div className="relative mb-7 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-xs lg:hidden">
            <img
              src={HERO_IMAGE_URL}
              alt="CityQuest"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-foreground backdrop-blur-md">
              Персональні міські маршрути
            </span>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Швидкий старт
            </p>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-4xl">
              Вхід до CityQuest
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Обери зручний спосіб авторизації в один клік — без паролів та
              зайвих анкет.
            </p>
          </div>

          <div className="relative mt-8">
            <button
              type="button"
              disabled={isLoading}
              className="group flex h-14 w-full items-center justify-between rounded-2xl border border-border bg-surface px-5 text-base font-semibold text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-md active:translate-y-0 active:scale-[0.99] disabled:opacity-60"
            >
              <span className="flex items-center gap-3">
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                ) : (
                  <GoogleIcon />
                )}
                <span>
                  {isLoading ? 'Виконується вхід...' : 'Продовжити з Google'}
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground" />
            </button>

            {!isLoading && (
              <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-2xl opacity-[0.001]">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Помилка з’єднання з Google')}
                  width="384"
                  size="large"
                />
              </div>
            )}
          </div>

          {error && (
            <p className="mt-3 text-xs font-medium text-red-500">{error}</p>
          )}
        </div>

        <div className="text-xs text-muted">
          Продовжуючи, ти погоджуєшся з правилами платформи CityQuest.
        </div>
      </div>

      <div className="relative hidden p-5 lg:col-span-6 lg:flex lg:items-center">
        <div className="relative h-[calc(100vh-2.5rem)] max-h-[780px] w-full overflow-hidden rounded-[2rem] border border-border/80 bg-surface shadow-sm">
          <img
            src={HERO_IMAGE_URL}
            alt="CityQuest"
            className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-12 text-white">
            <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
              Персональні міські маршрути
            </span>
            <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight tracking-tight">
              Кожна прогулянка — новий сценарій твого міста.
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/80">
              Обирай компанію, час і точку старту — отримуй живий маршрут із
              завданнями та відкривай нові звання.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;