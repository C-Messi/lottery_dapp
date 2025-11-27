import { useState, useCallback } from 'react';

export const useNotification = () => {
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = useCallback((msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  }, []);

  return { notification, showNotification };
};

