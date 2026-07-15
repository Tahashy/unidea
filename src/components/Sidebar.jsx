import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, FileText, LogOut, X, Sparkles, BrainCircuit } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

export function Sidebar({ isOpen, setIsOpen }) {
  const { user, isPremium, setIsPremium } = useAuth();

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Calendario', icon: Calendar, path: '/calendario' },
    { name: 'Equipos', icon: Users, path: '/equipos' },
    { name: 'Notas', icon: FileText, path: '/notas' },
  ];

  if (isPremium) {
    navItems.push({ name: 'Tutor IA', icon: BrainCircuit, path: '/tutor' });
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed left-0 top-0 h-screen w-64 glass-panel border-r border-[#2e2d36] flex flex-col z-50 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            unidea.
          </h1>
          <button 
            className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5"
            onClick={() => setIsOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-purple-500/20 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                }`
              }
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#2e2d36] mt-auto">
          <div className="flex items-center justify-between px-4 py-3 mb-4 bg-purple-900/10 rounded-xl border border-purple-500/20">
            <div className="flex items-center gap-2 text-purple-300">
              <Sparkles size={16} />
              <span className="text-sm font-medium">Premium</span>
            </div>
            <button 
              onClick={() => setIsPremium(!isPremium)}
              className={`w-10 h-5 rounded-full relative transition-colors ${isPremium ? 'bg-purple-500' : 'bg-gray-600'}`}
            >
              <div className={`w-3 h-3 bg-white rounded-full absolute top-1 transition-transform ${isPremium ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-200 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
