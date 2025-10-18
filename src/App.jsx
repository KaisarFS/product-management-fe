import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import FullScreenLoader from './components/FullScreenLoader';
import useAuth from './hooks/useAuth';

function ProtectedRoute({ children }) {
  const { token, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <FullScreenLoader message="Loading your workspace..." />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
