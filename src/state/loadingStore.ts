type Listener = () => void;

let pendingRequests = 0;
const listeners = new Set<Listener>();

const notify = () => {
  listeners.forEach((listener) => listener());
};

export const loadingStore = {
  start() {
    pendingRequests += 1;
    notify();
  },
  stop() {
    pendingRequests = Math.max(0, pendingRequests - 1);
    notify();
  },
  isLoading() {
    return pendingRequests > 0;
  },
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
