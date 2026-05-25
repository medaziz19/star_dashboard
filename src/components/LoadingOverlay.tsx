import { useSyncExternalStore } from 'react';
import { loadingStore } from '../state/loadingStore';

export const LoadingOverlay = () => {
  const isLoading = useSyncExternalStore(
    loadingStore.subscribe,
    loadingStore.isLoading,
    loadingStore.isLoading,
  );

  if (!isLoading) {
    return null;
  }

  return (
    <div className="loading-overlay" role="status" aria-live="polite">
      <div className="spinner" />
      <span>Loading...</span>
    </div>
  );
};
