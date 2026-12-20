import { useGoogleAuth } from '../components/Auth/useGoogleAuth';
import { AuthHeader } from '../components/Auth/AuthHeader';
import { AuthMobileBanner } from '../components/Auth/AuthMobileBanner';
import { GoogleAuthButton } from '../components/Auth/GoogleAuthButton';
import { AuthHeroPanel } from '../components/Auth/AuthHeroPanel';
import { motion } from 'motion/react';

export const AuthPage = () => {
  const { isLoading, error, handleSuccess, handleError } = useGoogleAuth();

  return (
    <div className="grid min-h-[100dvh] bg-background text-foreground antialiased selection:bg-primary selection:text-white lg:grid-cols-12">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-14 sm:py-10 lg:col-span-6 lg:px-20 xl:px-24">
        <motion.div
          initial={{ y: -12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthHeader />
        </motion.div>

        <motion.main
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.1, delayChildren: 0.12 } },
          }}
          className="mx-auto my-auto w-full max-w-sm py-8 lg:py-12"
        >
          <motion.div variants={{ hidden: { y: 16, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
            <AuthMobileBanner />
          </motion.div>

          <motion.div variants={{ hidden: { y: 18, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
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
          </motion.div>

          <motion.div
            variants={{ hidden: { y: 18, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            whileTap={{ scale: 0.99 }}
          >
            <GoogleAuthButton
              isLoading={isLoading}
              error={error}
              onSuccess={handleSuccess}
              onError={handleError}
            />
          </motion.div>
        </motion.main>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="text-xs text-muted"
        >
          Продовжуючи, ти погоджуєшся з правилами платформи CityQuest.
        </motion.footer>
      </div>

      <AuthHeroPanel />
    </div>
  );
};

export default AuthPage;