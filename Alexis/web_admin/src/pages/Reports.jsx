import React, { useState, useEffect } from 'react';
import { ReportService } from '../services/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, PieChart, Pie, Cell
} from 'recharts';
import { Calendar, TrendingUp, DollarSign, ShoppingCart, Award } from 'lucide-react';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(15,15,35,0.95)',
        border: '1px solid rgba(99,102,241,0.3)',
        borderRadius: '8px', padding: '0.8rem 1rem',
      }}>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#a5b4fc' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ margin: '4px 0 0', fontWeight: '600', color: p.color, fontSize: '0.9rem' }}>
            {p.name}: {typeof p.value === 'number' && p.name.includes('thu')
              ? `${p.value.toLocaleString()}đ`
              : p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Reports() {
  const [activeTab, setActiveTab] = useState('overview'); // overview | daily | monthly
  const [chartData7, setChartData7] = useState([]);
  const [chartData30, setChartData30] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [monthlyData, setMonthlyData] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState({ today: {}, month: {} });

  useEffect(() => {
    loadOverview();
  }, []);

  const loadOverview = async () => {
    setLoading(true);
    try {
      const [chart7, chart30, top, sum] = await Promise.all([
        ReportService.getRevenueChart(7).catch(() => ({ chartData: [] })),
        ReportService.getRevenueChart(30).catch(() => ({ chartData: [] })),
        ReportService.getTopProducts(8, 30).catch(() => ({ topProducts: [] })),
        ReportService.getSummary().catch(() => null),
      ]);
      setChartData7(chart7?.chartData || []);
      setChartData30(chart30?.chartData || []);
      setTopProducts(top?.topProducts || []);
      if (sum) setSummary(sum);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const loadMonthly = async () => {
    setLoading(true);
    const [year, month] = selectedMonth.split('-');
    try {
      const data = await ReportService.getMonthlyReport(year, month);
      setMonthlyData(data);
    } catch (e) {
      alert('Lỗi khi tải báo cáo tháng');
    }
    setLoading(false);
  };

  const loadDaily = async () => {
    setLoading(true);
    try {
      const data = await ReportService.getDailyReport(selectedDate);
      setDailyData(data);
    } catch (e) {
      alert('Lỗi khi tải báo cáo ngày');
    }
    setLoading(false);
  };

  const tabs = [
    { id: 'overview', label: '📊 Tổng quan', icon: TrendingUp },
    { id: 'daily', label: '📅 Theo ngày', icon: Calendar },
    { id: 'monthly', label: '📆 Theo tháng', icon: Calendar },
  ];

  return (
    <div className="animate-slide-up">
      <header className="topbar" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Báo Cáo & Thống Kê</h1>
      </header>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Doanh thu hôm nay', value: `${(summary?.today?.revenue || 0).toLocaleString()}đ`, icon: DollarSign, color: 'var(--color-success)' },
          { label: 'Đơn hàng hôm nay', value: summary?.today?.orders || 0, icon: ShoppingCart, color: 'var(--color-primary)' },
          { label: 'Doanh thu tháng', value: `${(summary?.month?.revenue || 0).toLocaleString()}đ`, icon: TrendingUp, color: 'var(--color-accent)' },
          { label: 'Lợi nhuận tháng', value: `${(summary?.month?.profit || 0).toLocaleString()}đ`, icon: Award, color: 'var(--color-warning)' },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="stat-card glass-panel" style={{ borderLeft: `4px solid ${card.color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <h3 style={{ fontSize: '0.78rem', color: 'var(--color-text-muted-dark)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{card.label}</h3>
                <Icon size={18} color={card.color} />
              </div>
              <p className="stat-value" style={{ color: card.color, fontSize: '1.4rem' }}>{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--color-border-dark)', paddingBottom: '0' }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.7rem 1.2rem',
              background: 'none',
              border: 'none',
              color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-muted-dark)',
              borderBottom: activeTab === tab.id ? '2px solid var(--color-primary)' : '2px solid transparent',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontWeight: activeTab === tab.id ? '600' : '400',
              fontSize: '0.9rem',
              transition: 'all 0.2s',
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div>
          {/* 7 day chart */}
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: '0 0 1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="var(--color-primary)" /> Doanh Thu 7 Ngày Gần Đây
            </h3>
            {loading ? <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>⏳ Đang tải...</div> : (
              chartData7.length === 0
                ? <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted-dark)' }}>Chưa có dữ liệu</div>
                : (
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={chartData7} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend formatter={v => <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{v}</span>} />
                      <Bar dataKey="revenue" name="Doanh thu" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="profit" name="Lợi nhuận" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )
            )}
          </div>

          {/* Top Products + 30 day line */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Top Products Pie */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={18} color="var(--color-warning)" /> Top Sản Phẩm Bán Chạy (30 ngày)
              </h3>
              {topProducts.length === 0 ? (
                <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted-dark)' }}>Chưa có dữ liệu</div>
              ) : (
                <div>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={topProducts.slice(0, 6)} dataKey="totalQuantity" nameKey="productName" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {topProducts.slice(0, 6).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(value, name) => [value + ' cái', name]} contentStyle={{ background: 'rgba(15,15,35,0.95)', border: '1px solid rgba(99,102,241,0.3)', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {topProducts.slice(0, 5).map((p, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                          <span>{p.productName || 'N/A'}</span>
                        </div>
                        <span style={{ color: 'var(--color-text-muted-dark)' }}>{p.totalQuantity} cái</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 30-day line chart */}
            <div className="glass-panel" style={{ padding: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1.5rem' }}>📈 Xu hướng 30 ngày</h3>
              {chartData30.length === 0 ? (
                <div style={{ height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted-dark)' }}>Chưa có dữ liệu</div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData30} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={4} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="revenue" name="Doanh thu" stroke="#6366f1" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: DAILY */}
      {activeTab === 'daily' && (
        <div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
              style={{ padding: '0.7rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-dark)', background: 'rgba(255,255,255,0.04)', color: 'inherit', fontFamily: 'inherit', fontSize: '0.9rem', outline: 'none' }} />
            <button className="btn btn-primary" onClick={loadDaily} disabled={loading}>
              {loading ? '⏳' : '🔍'} Xem báo cáo
            </button>
          </div>

          {dailyData && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  { label: 'Doanh thu', value: `${(dailyData.revenue || 0).toLocaleString()}đ`, color: 'var(--color-success)' },
                  { label: 'Lợi nhuận', value: `${(dailyData.profit || 0).toLocaleString()}đ`, color: 'var(--color-warning)' },
                  { label: 'Số đơn hàng', value: dailyData.totalOrders || 0, color: 'var(--color-primary)' },
                ].map((c, i) => (
                  <div key={i} className="glass-panel stat-card" style={{ borderLeft: `4px solid ${c.color}` }}>
                    <h3 style={{ fontSize: '0.82rem', color: 'var(--color-text-muted-dark)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{c.label}</h3>
                    <p className="stat-value" style={{ color: c.color }}>{c.value}</p>
                  </div>
                ))}
              </div>

              {/* Top products */}
              {dailyData.topProducts?.length > 0 && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: '0 0 1rem' }}>🏆 Top sản phẩm bán chạy ngày {selectedDate}</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {dailyData.topProducts.map((p, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: COLORS[i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '700' }}>{i + 1}</span>
                          <span style={{ fontWeight: '600' }}>{p.productName}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--color-text-muted-dark)' }}>
                          <span>{p.quantity} cái</span>
                          <span style={{ color: 'var(--color-success)', fontWeight: '600' }}>{(p.revenue || 0).toLocaleString()}đ</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Orders list */}
              {dailyData.orders?.length > 0 && (
                <div className="glass-panel" style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '1.5rem 1.5rem 0' }}><h3 style={{ margin: 0 }}>📋 Danh sách đơn hàng ({dailyData.orders.length})</h3></div>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                    <thead>
                      <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
                        {['Mã đơn', 'Giờ', 'Tổng tiền', 'Thanh toán', 'Lợi nhuận'].map(h => (
                          <th key={h} style={{ padding: '0.8rem 1.2rem', textAlign: 'left', fontSize: '0.78rem', color: 'var(--color-text-muted-dark)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {dailyData.orders.map(o => (
                        <tr key={o.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                          <td style={{ padding: '0.9rem 1.2rem', fontWeight: '600', fontSize: '0.85rem' }}>#{(o.orderNumber || o.id || '').substring(0, 10)}</td>
                          <td style={{ padding: '0.9rem 1.2rem', fontSize: '0.82rem', color: 'var(--color-text-muted-dark)' }}>{o.createdAt ? new Date(o.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                          <td style={{ padding: '0.9rem 1.2rem', color: 'var(--color-success)', fontWeight: '600' }}>{(o.total || 0).toLocaleString()}đ</td>
                          <td style={{ padding: '0.9rem 1.2rem', fontSize: '0.82rem' }}>{o.paymentMethod === 'transfer' ? '💳 Chuyển khoản' : '💵 Tiền mặt'}</td>
                          <td style={{ padding: '0.9rem 1.2rem', color: 'var(--color-warning)', fontWeight: '600' }}>{(o.profit || 0).toLocaleString()}đ</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {dailyData.totalOrders === 0 && (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted-dark)' }}>
                  Không có đơn hàng nào ngày {selectedDate}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB: MONTHLY */}
      {activeTab === 'monthly' && (
        <div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            <input type="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)}
              style={{ padding: '0.7rem 1rem', borderRadius: '8px', border: '1px solid var(--color-border-dark)', background: 'rgba(255,255,255,0.04)', color: 'inherit', fontFamily: 'inherit', fontSize: '0.9rem', outline: 'none' }} />
            <button className="btn btn-primary" onClick={loadMonthly} disabled={loading}>
              {loading ? '⏳' : '🔍'} Xem báo cáo
            </button>
          </div>

          {monthlyData && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  { label: 'Doanh thu tháng', value: `${(monthlyData.revenue || 0).toLocaleString()}đ`, color: 'var(--color-success)' },
                  { label: 'Lợi nhuận', value: `${(monthlyData.profit || 0).toLocaleString()}đ`, color: 'var(--color-warning)' },
                  { label: 'Tổng đơn hàng', value: monthlyData.totalOrders || 0, color: 'var(--color-primary)' },
                  { label: 'Doanh thu TB/ngày', value: `${(monthlyData.dailyBreakdown?.length > 0 ? Math.round(monthlyData.revenue / monthlyData.dailyBreakdown.length) : 0).toLocaleString()}đ`, color: 'var(--color-accent)' },
                ].map((c, i) => (
                  <div key={i} className="glass-panel stat-card" style={{ borderLeft: `4px solid ${c.color}` }}>
                    <h3 style={{ fontSize: '0.78rem', color: 'var(--color-text-muted-dark)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{c.label}</h3>
                    <p className="stat-value" style={{ color: c.color, fontSize: '1.3rem' }}>{c.value}</p>
                  </div>
                ))}
              </div>

              {monthlyData.dailyBreakdown?.length > 0 && (
                <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                  <h3 style={{ margin: '0 0 1.5rem' }}>📊 Doanh thu từng ngày trong tháng</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={monthlyData.dailyBreakdown} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={1} axisLine={false} tickLine={false}
                        tickFormatter={v => v ? v.split('-')[2] : ''} />
                      <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="revenue" name="Doanh thu" fill="#6366f1" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {monthlyData.topProducts?.length > 0 && (
                <div className="glass-panel" style={{ padding: '1.5rem' }}>
                  <h3 style={{ margin: '0 0 1rem' }}>🏆 Top sản phẩm bán chạy tháng</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {monthlyData.topProducts.slice(0, 8).map((p, i) => (
                      <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}>{i + 1}</span>
                          <span style={{ fontWeight: '600' }}>{p.productName}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem' }}>
                          <span style={{ color: 'var(--color-text-muted-dark)' }}>{p.quantity} cái</span>
                          <span style={{ color: 'var(--color-success)', fontWeight: '600' }}>{(p.revenue || 0).toLocaleString()}đ</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
