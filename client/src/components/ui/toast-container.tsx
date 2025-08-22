import React from 'react';
import { CalmingToast } from './micro-interactions';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
  isVisible: boolean;
}

// Temporary fallback to avoid context issues
export const ToastContainer = () => {
  const [toasts] = React.useState<Toast[]>([]);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <CalmingToast
          key={toast.id}
          type={toast.type}
          message={toast.message}
          isVisible={toast.isVisible}
          onClose={() => {}}
        />
      ))}
    </div>
  );
};