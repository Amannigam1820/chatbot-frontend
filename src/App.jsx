import ErrorBoundary from './components/ErrorBoundary.jsx';
import { ThemeProvider } from './providers/ThemeProvider.jsx';
import Dashboard from './pages/Dashboard.jsx';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <Dashboard />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
