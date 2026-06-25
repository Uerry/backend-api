import React, { useState, useEffect } from 'react';
import { OrderService } from '../services/api';
import { ShoppingCart } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await OrderService.getOrders();
      setOrders(data);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Không thể lấy dữ liệu đơn hàng');
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const d = new Date(dateString);
    return d.toLocaleString('vi-VN');
  };

  return (
    <>
      <header className="topbar">
        <h1 className="page-title animate-slide-up">Lịch sử Đơn hàng</h1>
        <div className="user-profile glass-panel">
          <span className="avatar">A</span>
          <span>Admin</span>
        </div>
      </header>

      <div className="glass-panel animate-slide-up" style={{ marginTop: '2rem', padding: '1.5rem', overflowX: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
          <ShoppingCart size={24} color="var(--color-primary)" />
          <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Danh sách đơn hàng</h2>
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>Đang tải dữ liệu...</div>
        ) : error ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-danger)' }}>{error}</div>
        ) : orders.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted-light)' }}>
            Chưa có đơn hàng nào.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid rgba(128, 128, 128, 0.2)' }}>
                <th style={{ padding: '1rem', color: 'var(--color-primary)' }}>Mã Đơn</th>
                <th style={{ padding: '1rem', color: 'var(--color-primary)' }}>Thời gian</th>
                <th style={{ padding: '1rem', color: 'var(--color-primary)', textAlign: 'right' }}>Tổng tiền</th>
                <th style={{ padding: '1rem', color: 'var(--color-primary)', textAlign: 'center' }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} style={{ borderBottom: '1px solid rgba(128, 128, 128, 0.1)', transition: 'background 0.2s' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>#{order.id.slice(0, 8)}</td>
                  <td style={{ padding: '1rem' }}>{formatDate(order.date)}</td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: 'var(--color-success)' }}>
                    {order.total_price ? order.total_price.toLocaleString() : 0}đ
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ 
                      padding: '4px 12px', 
                      borderRadius: '20px', 
                      backgroundColor: 'rgba(16, 185, 129, 0.2)', 
                      color: 'var(--color-success)',
                      fontSize: '0.85rem',
                      fontWeight: '500'
                    }}>Hoàn tất</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
