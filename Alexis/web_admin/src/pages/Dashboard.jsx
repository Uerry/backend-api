import React, { useState, useEffect } from 'react';
import { ProductService, OrderService, ReportService } from '../services/api';
import { Package, DollarSign, ShoppingCart, TrendingUp, AlertTriangle, ArrowUp } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';

// Custom Tooltip cho recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15,15,35,0.95)',
        border: '1px solid rgba(99,102,241,0.3)',
        borderRadius: '8px',
        padding: '0.8rem 1rem',
      }}>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#a5b4fc' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ margin: '4px 0 0', fontWeight: '600', color: p.color, fontSize: '0.9rem' }}>
            {p.name}: {(p.value || 0).toLocaleString()}đ
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats, setStats] = useState({ revenue: 0, totalOrders: 0, totalProducts: 0, lowStock: 0 });
  const [chartData, setChartData] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [todaySummary, setTodaySummary] = useState({ revenue: 0, orders: 0, profit: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [productsRes, ordersRes, chartRes, summaryRes] = await Promise.all([
        ProductService.getProducts().catch(() => []),
        OrderService.getOrders().catch(() => []),
        ReportService.getRevenueChart(7).catch(() => ({ chartData: [] })),
        ReportService.getSummary().catch(() => null),
      ]);

      const products = Array.isArray(productsRes) ? productsRes : [];
      const orders = Array.isArray(ordersRes) ? ordersRes : [];
      const revenue = orders.reduce((sum, o) => sum + (o.total || o.total_price || 0), 0);
      const lowStockList = products.filter(p => (p.quantity || 0) < 10);

      setStats({
        revenue,
        totalOrders: orders.length,
        totalProducts: products.length,
        lowStock: lowStockList.length,
      });
      setLowStockProducts(lowStockList.slice(0, 5));
      setRecentOrders(orders.slice(0, 5));
      setChartData(chartRes?.chartData || []);

      if (summaryRes?.today) {
        setTodaySummary(summaryRes.today);
      }
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--color-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: 'var(--color-text-muted-dark)' }}>Đang tải dữ liệu...</p>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      <header className="topbar" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Trang Chủ & Thống kê</h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted-dark)', marginTop: '4px' }}>
            Hôm nay: {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="user-profile glass-panel">
          <span className="avatar">A</span>
          <span>Admin</span>
        </div>
      </header>

      {/* Stat Cards */}
      <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Tổng Doanh Thu', value: `${stats.revenue.toLocaleString()}đ`, icon: DollarSign, color: 'var(--color-success)', sub: `Hôm nay: ${todaySummary.revenue.toLocaleString()}đ` },
          { label: 'Đơn Hàng', value: stats.totalOrders, icon: ShoppingCart, color: 'var(--color-primary)', sub: `Hôm nay: ${todaySummary.orders} đơn` },
          { label: 'Sắp Hết Hàng', value: stats.lowStock, icon: AlertTriangle, color: 'var(--color-warning)', sub: 'Tồn kho < 10' },
          { label: 'Tổng Mặt Hàng', value: stats.totalProducts, icon: Package, color: 'var(--color-accent)', sub: `Lợi nhuận hôm nay: ${todaySummary.profit.toLocaleString()}đ` },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="stat-card glass-panel" style={{ borderLeft: `4px solid ${card.color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <h3 style={{ color: 'var(--color-text-muted-dark)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{card.label}</h3>
                <Icon size={20} color={card.color} />
              </div>
              <p className="stat-value" style={{ color: card.color }}>{card.value}</p>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted-dark)', marginTop: '4px' }}>{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Revenue Area Chart */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Doanh Thu 7 Ngày Gần Đây</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ArrowUp size={14} /> Biểu đồ doanh thu
            </span>
          </div>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Doanh thu" stroke="#6366f1" fill="url(#revGradient)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="profit" name="Lợi nhuận" stroke="#10b981" fill="url(#profGradient)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted-dark)' }}>
              Chưa có dữ liệu doanh thu
            </div>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} color="var(--color-warning)" /> Sắp Hết Hàng
          </h3>
          {lowStockProducts.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted-dark)', fontSize: '0.85rem' }}>✅ Tất cả sản phẩm đủ hàng</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {lowStockProducts.map(p => (
                <div key={p.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '0.75rem', borderRadius: '8px',
                  background: 'rgba(245,158,11,0.08)',
                  border: '1px solid rgba(245,158,11,0.2)',
                }}>
                  <div>
                    <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted-dark)' }}>{p.category}</div>
                  </div>
                  <span style={{
                    background: p.quantity === 0 ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)',
                    color: p.quantity === 0 ? '#f87171' : '#fbbf24',
                    padding: '0.25rem 0.6rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700'
                  }}>
                    {p.quantity === 0 ? 'Hết hàng' : `Còn ${p.quantity}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.5rem 1.5rem 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>5 Đơn Hàng Mới Nhất</h3>
          <a href="/orders" style={{ fontSize: '0.82rem', color: 'var(--color-primary)', textDecoration: 'none' }}>Xem tất cả →</a>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Mã đơn', 'Thời gian', 'Tổng tiền', 'Thanh toán', 'Trạng thái'].map(h => (
                <th key={h} style={{ padding: '0.8rem 1.2rem', textAlign: 'left', fontSize: '0.8rem', color: 'var(--color-text-muted-dark)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentOrders.length === 0 ? (
              <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted-dark)' }}>Chưa có đơn hàng</td></tr>
            ) : (
              recentOrders.map(o => (
                <tr key={o.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem 1.2rem', fontWeight: '600', fontSize: '0.85rem' }}>#{(o.orderNumber || o.id || '').substring(0, 10)}</td>
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: 'var(--color-text-muted-dark)' }}>
                    {o.createdAt ? new Date(o.createdAt).toLocaleString('vi-VN') : '—'}
                  </td>
                  <td style={{ padding: '1rem 1.2rem', color: 'var(--color-success)', fontWeight: '600' }}>
                    {(o.total || o.total_price || 0).toLocaleString()}đ
                  </td>
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem' }}>
                    {o.paymentMethod === 'transfer' ? '💳 Chuyển khoản' : '💵 Tiền mặt'}
                  </td>
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <span style={{
                      background: 'rgba(16,185,129,0.15)',
                      color: '#10b981',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {o.status || 'completed'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
