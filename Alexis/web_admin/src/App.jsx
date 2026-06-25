import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './services/firebase';
import './App.css';
import {
  LayoutDashboard, Package, ShoppingCart, Bot,
  Users, BarChart2, LogOut, ChevronRight
} from 'lucide-react';

// Import Pages
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Chatbot from './pages/Chatbot';
import Login from './pages/Login';
import Employees from './pages/Employees';
import Reports from './pages/Reports';

function ProtectedLayout({ user, onLogout }) {
  const location = useLocation();
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  const navItems = [
    { path: '/', title: 'Dashboard', icon: LayoutDashboard },
    { path: '/products', title: 'Sản phẩm', icon: Package },
    { path: '/orders', title: 'Đơn hàng', icon: ShoppingCart },
    { path: '/employees', title: 'Nhân viên', icon: Users },
    { path: '/reports', title: 'Báo cáo', icon: BarChart2 },
    { path: '/chatbot', title: 'Chatbot AI', icon: Bot },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className={`app-container ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="sidebar glass-panel">
        <div style={{ padding: '0 0 1.5rem' }}>
          <h2 className="logo">🏪 SmartStore</h2>
          <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted-dark)', marginTop: '-0.5rem', paddingLeft: '1.5rem' }}>
            Admin Panel v2.0
          </p>
        </div>

        <nav className="nav-menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${active ? 'active' : ''}`}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'space-between' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Icon size={20} />
                  {item.title}
                </span>
                {active && <ChevronRight size={14} />}
              </Link>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', padding: '1rem 0', borderTop: '1px solid var(--color-border-dark)' }}>
          {/* User info */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            padding: '0.8rem 1.5rem', marginBottom: '0.5rem'
          }}>
            <span style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: 'var(--color-primary)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontWeight: '700', fontSize: '0.85rem'
            }}>
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </span>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: '600' }}>Admin</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted-dark)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.email}
              </div>
            </div>
          </div>

          <button onClick={() => setIsDarkMode(!isDarkMode)} className="btn theme-toggle" style={{ width: 'calc(100% - 2rem)', margin: '0 1rem 0.5rem' }}>
            {isDarkMode ? '☀️ Light' : '🌙 Dark'} Mode
          </button>

          <button
            onClick={onLogout}
            className="btn"
            style={{
              width: 'calc(100% - 2rem)', margin: '0 1rem',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              background: 'rgba(239,68,68,0.1)', color: '#f87171',
              border: '1px solid rgba(239,68,68,0.3)',
            }}
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </div>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/chatbot" element={<Chatbot />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(undefined); // undefined = loading
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser || null);
    });
    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  // Loading state
  if (user === undefined) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', color: 'white'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏪</div>
          <p>Đang tải SmartStore...</p>
        </div>
      </div>
    );
  }

  // Nếu chưa đăng nhập
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="*" element={<Login onLogin={setUser} />} />
      </Routes>
    );
  }

  // Đã đăng nhập
  return <ProtectedLayout user={user} onLogout={handleLogout} />;
}

export default App;
