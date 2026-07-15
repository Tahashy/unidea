import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Equipos } from './pages/Equipos';
import { Notas } from './pages/Notas';
import { Calendario } from './pages/Calendario';
import { TutorIA } from './pages/TutorIA';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#16151a',
              color: '#fff',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '16px',
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="equipos" element={<Equipos />} />
            <Route path="notas" element={<Notas />} />
            <Route path="calendario" element={<Calendario />} />
            <Route path="tutor" element={<TutorIA />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
