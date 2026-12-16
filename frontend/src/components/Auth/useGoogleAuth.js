import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import { authStorage } from '../../utils/storage';

export const useGoogleAuth = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authStorage.getToken()) {
      navigate('/home', { replace: true });
    }
  }, [navigate]);

  const handleSuccess = useCallback(
    async (response) => {
      if (!response?.credential) {
        setError('Google не повернув токен доступу');
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const { data } = await api.post('/api/auth/google', {
          credential: response.credential,
        });

        authStorage.setSession(data.token, data.user);
        navigate('/home', { replace: true });
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Не вдалося увійти. Спробуй ще раз.'
        );
      } finally {
        setIsLoading(false);
      }
    },
    [navigate]
  );

  const handleError = useCallback(() => {
    setError('Помилка з’єднання з Google');
  }, []);

  return {
    isLoading,
    error,
    handleSuccess,
    handleError,
  };
};