import { useMemo } from 'react';
import { useToast } from '../context/ToastContext';
import { errorMessage } from './api';

/** Admin notifications (top-right, like bootstrap-notify in the original panel). */
export default function useNotify() {
  const toast = useToast();
  return useMemo(
    () => ({
      success: (message) => toast.show(message, 'success', { position: 'top-right', title: 'Success' }),
      error: (errOrMessage) =>
        toast.show(typeof errOrMessage === 'string' ? errOrMessage : errorMessage(errOrMessage), 'error', {
          position: 'top-right',
          title: 'Error',
          duration: 5000,
        }),
    }),
    [toast],
  );
}
