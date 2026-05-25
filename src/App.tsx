import { Toaster } from 'react-hot-toast';
import { AppRouter } from './app/router';
import { LoadingOverlay } from './components/LoadingOverlay';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <AppRouter />
      <LoadingOverlay />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}

export default App;
