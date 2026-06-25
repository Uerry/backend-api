import React, { useState } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { auth } from '../services/firebase';
import app from '../services/firebase';

const db = getFirestore(app);

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // 1. Đăng nhập Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;

      // 2. Kiểm tra role trong Firestore
      const userDocRef = doc(db, 'users', uid);
      const userDocSnap = await getDoc(userDocRef);

      if (!userDocSnap.exists()) {
        await signOut(auth);
        setError('Không tìm thấy thông tin tài khoản trong hệ thống.');
        setLoading(false);
        return;
      }

      const userData = userDocSnap.data();
      const role = userData.role || 'cashier';
      const status = userData.status || 'active';

      // 3. Kiểm tra status
      if (status === 'inactive') {
        await signOut(auth);
        setError('Tài khoản đã bị vô hiệu hóa. Liên hệ quản trị viên.');
        setLoading(false);
        return;
      }

      // 4. Chỉ cho phép Admin vào Web Admin
      if (role !== 'admin') {
        await signOut(auth);
        setError(
          role === 'cashier'
            ? '🚫 Tài khoản nhân viên chỉ được đăng nhập qua ứng dụng Flutter.'
            : '🚫 Tài khoản khách hàng không có quyền truy cập trang quản trị.'
        );
        setLoading(false);
        return;
      }

      // 5. Hợp lệ → vào dashboard
      onLogin({ ...userCredential.user, role, name: userData.name });

    } catch (err) {
      console.error(err);
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        setError('Email hoặc mật khẩu không đúng.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Email không hợp lệ.');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Quá nhiều lần thử. Vui lòng thử lại sau vài phút.');
      } else {
        setError('Đăng nhập thất bại. Kiểm tra lại kết nối.');
      }
    }
    setLoading(false);
  };


  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '3rem 2.5rem',
        textAlign: 'center',
        animation: 'slideUp 0.4s ease',
      }}>
        {/* Logo */}
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🏪</div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: '700', margin: '0 0 0.5rem' }}>SmartStore Admin</h1>
        <p style={{ color: 'var(--color-text-muted-dark)', marginBottom: '2rem', fontSize: '0.9rem' }}>
          Đăng nhập để quản lý cửa hàng
        </p>

        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.15)',
            border: '1px solid rgba(239,68,68,0.4)',
            borderRadius: '8px',
            padding: '0.8rem',
            marginBottom: '1.5rem',
            color: '#f87171',
            fontSize: '0.875rem',
          }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted-dark)', display: 'block', marginBottom: '0.4rem' }}>
              EMAIL
            </label>
            <input
              type="email"
              placeholder="admin@store.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                border: '1px solid var(--color-border-dark)',
                background: 'rgba(255,255,255,0.05)',
                color: 'inherit',
                fontFamily: 'inherit',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--color-border-dark)'}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--color-text-muted-dark)', display: 'block', marginBottom: '0.4rem' }}>
              MẬT KHẨU
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '0.9rem 1rem',
                borderRadius: '10px',
                border: '1px solid var(--color-border-dark)',
                background: 'rgba(255,255,255,0.05)',
                color: 'inherit',
                fontFamily: 'inherit',
                fontSize: '1rem',
                outline: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--color-primary)'}
              onBlur={e => e.target.style.borderColor = 'var(--color-border-dark)'}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1rem',
              fontWeight: '600',
              marginTop: '0.5rem',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? '⏳ Đang đăng nhập...' : '🔐 Đăng Nhập'}
          </button>
        </form>

        <p style={{ marginTop: '1.5rem', fontSize: '0.78rem', color: 'var(--color-text-muted-dark)' }}>
          Chỉ tài khoản Admin mới có quyền truy cập.
        </p>
      </div>
    </div>
  );
}
