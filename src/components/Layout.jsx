import { useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { useEventReminders } from '../hooks/useEventReminders';
import { Menu } from 'lucide-react';

export function Layout() {
  const { user, loading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Iniciar el chequeo de recordatorios en segundo plano
  useEventReminders();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f0e13]">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#0f0e13] text-gray-100">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen transition-all duration-300 w-full max-w-[100vw]">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 glass-panel border-b border-[#2e2d36] sticky top-0 z-30">
          <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            unidea.
          </h1>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 bg-white/5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <Menu size={24} />
          </button>
        </header>

        <div className="flex-1 p-4 lg:p-8 animate-in fade-in duration-500 w-full">
          <div className="max-w-6xl mx-auto w-full h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
