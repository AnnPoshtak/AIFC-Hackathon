import { ArrowRight, Loader2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { GoogleIcon } from './GoogleIcon';

export const GoogleAuthButton = ({ isLoading, error, onSuccess, onError }) => (
  <div className="mt-8">
    <div className="relative">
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
            onSuccess={onSuccess}
            onError={onError}
            width="384"
            size="large"
          />
        </div>
      )}
    </div>

    {error && (
      <p className="mt-3 text-xs font-medium text-red-500" role="alert">
        {error}
      </p>
    )}
  </div>
);