import AppRouter from './app/routing/AppRouter';
import { ToastProvider } from './components/feedback/ToastProvider';

export default function App() {
  return (
    <ToastProvider>
      <AppRouter />
    </ToastProvider>
  );
}
