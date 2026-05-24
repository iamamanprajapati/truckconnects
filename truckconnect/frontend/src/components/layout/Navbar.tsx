import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useNotifStore } from '../../store/notificationStore';
import { useLang, useT } from '../../utils/i18n';
import { authService } from '../../services/authService';
import { Bell, Icon, Menu, TruckLogo, X } from '../icons';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { lang, setLang } = useLang();
  const t = useT();
  const unreadCount = useNotifStore((s) => s.unreadCount);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {/* noop */}
    logout();
    navigate('/');
  };

  const dashboardPath =
    user?.role === 'TRUCK_OWNER'
      ? '/owner/dashboard'
      : user?.role === 'CARGO_SENDER'
        ? '/sender/dashboard'
        : user?.role === 'ADMIN'
          ? '/admin'
          : '/';

  return (
    <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white">
            <TruckLogo size="md" className="text-white" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-xl text-secondary">TruckConnect</div>
            <div className="text-[10px] text-gray-500 -mt-1">ट्रकConnect</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={({ isActive }) => `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'text-primary' : 'text-gray-700 hover:text-primary'}`}>
            {t('home')}
          </NavLink>
          <NavLink to="/search" className={({ isActive }) => `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'text-primary' : 'text-gray-700 hover:text-primary'}`}>
            {t('search')}
          </NavLink>
          {isAuthenticated && (
            <NavLink to={dashboardPath} className={({ isActive }) => `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'text-primary' : 'text-gray-700 hover:text-primary'}`}>
              {t('dashboard')}
            </NavLink>
          )}

          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-bold hover:border-primary hover:text-primary transition"
            title="Toggle language"
          >
            {lang === 'en' ? 'हिं' : 'EN'}
          </button>

          {isAuthenticated ? (
            <>
              <Link
                to="/notifications"
                className="relative w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100"
              >
                <Icon icon={Bell} size="md" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-danger text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-100"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                    {user?.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium hidden lg:inline">{user?.name}</span>
                </button>
                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-elevated border border-gray-100 py-1 z-50"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-gray-50">{t('profile')}</Link>
                    {user?.role === 'TRUCK_OWNER' && <Link to="/owner/earnings" className="block px-4 py-2 text-sm hover:bg-gray-50">{t('earnings')}</Link>}
                    <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-danger hover:bg-red-50">{t('logout')}</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-primary">{t('login')}</Link>
              <Link to="/register" className="btn-primary text-sm h-10 px-4">{t('register')}</Link>
            </div>
          )}
        </div>

        {/* Mobile menu */}
        <button
          className="md:hidden w-10 h-10 flex items-center justify-center"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon icon={menuOpen ? X : Menu} size="lg" />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-2 space-y-1">
          <Link to="/" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-gray-50">{t('home')}</Link>
          <Link to="/search" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-gray-50">{t('search')}</Link>
          {isAuthenticated && (
            <>
              <Link to={dashboardPath} onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-gray-50">{t('dashboard')}</Link>
              <Link to="/notifications" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-gray-50">{t('notifications')}</Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-gray-50">{t('profile')}</Link>
              <button onClick={handleLogout} className="block w-full text-left px-3 py-2 rounded-lg text-danger hover:bg-red-50">{t('logout')}</button>
            </>
          )}
          {!isAuthenticated && (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg hover:bg-gray-50">{t('login')}</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block px-3 py-2 rounded-lg bg-primary text-white">{t('register')}</Link>
            </>
          )}
          <button
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="block w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50"
          >
            {lang === 'en' ? 'हिंदी में देखें' : 'View in English'}
          </button>
        </div>
      )}
    </nav>
  );
}
