import React, { useState, useEffect } from 'react';
import { EmployeeService } from '../services/api';
import { UserPlus, Edit, Trash2, X, Check, Shield, User, RotateCw } from 'lucide-react';

const EMPTY_FORM = { name: '', email: '', phone: '', role: 'cashier', status: 'active' };

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadEmployees(); }, []);

  const loadEmployees = async () => {
    setLoading(true);
    try {
      const data = await EmployeeService.getEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (e) {
      console.warn('Load employees error:', e);
      setEmployees([]);
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (emp) => {
    setEditingId(emp.id);
    setFormData({
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      role: emp.role || 'cashier',
      status: emp.status || 'active',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await EmployeeService.updateEmployee(editingId, {
          name: formData.name,
          phone: formData.phone,
          role: formData.role,
          status: formData.status,
        });
      } else {
        await EmployeeService.createEmployee(formData);
      }
      setShowForm(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      loadEmployees();
    } catch (e) {
      alert('Lỗi: ' + (e.message || 'Không thể lưu nhân viên'));
    }
    setSaving(false);
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Xóa nhân viên "${name}"?`)) {
      try {
        await EmployeeService.deleteEmployee(id);
        loadEmployees();
      } catch (e) {
        alert('Xóa thất bại');
      }
    }
  };

  const toggleStatus = async (emp) => {
    const newStatus = emp.status === 'active' ? 'inactive' : 'active';
    try {
      await EmployeeService.updateEmployee(emp.id, { status: newStatus });
      loadEmployees();
    } catch (e) {
      alert('Cập nhật thất bại');
    }
  };

  const handleResetPassword = async (id, name, email) => {
    if (window.confirm(`Reset mật khẩu cho "${name}"?\n\nMật khẩu tạm thời sẽ được gửi vào email: ${email}`)) {
      try {
        const result = await EmployeeService.resetPassword(id);
        alert(`✅ Mật khẩu đã được reset!\n\n${result.message}`);
        loadEmployees();
      } catch (e) {
        alert('❌ Lỗi: ' + (e.message || 'Không thể reset mật khẩu'));
      }
    }
  };

  const adminCount = employees.filter(e => e.role === 'admin').length;
  const activeCount = employees.filter(e => e.status === 'active').length;

  return (
    <div className="animate-slide-up">
      <header className="topbar" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Quản lý Nhân viên</h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted-dark)', marginTop: '4px' }}>
            {employees.length} nhân viên · {activeCount} đang hoạt động · {adminCount} Admin
          </p>
        </div>
        <button className="btn btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UserPlus size={18} /> Thêm Nhân Viên
        </button>
      </header>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { label: 'Tổng nhân viên', value: employees.length, color: 'var(--color-primary)', icon: '👥' },
          { label: 'Đang hoạt động', value: activeCount, color: 'var(--color-success)', icon: '✅' },
          { label: 'Quản trị viên', value: adminCount, color: 'var(--color-warning)', icon: '🛡️' },
        ].map((card, i) => (
          <div key={i} className="glass-panel stat-card" style={{ borderLeft: `4px solid ${card.color}` }}>
            <h3 style={{ fontSize: '0.82rem', color: 'var(--color-text-muted-dark)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{card.label}</h3>
            <p className="stat-value" style={{ color: card.color }}>{card.icon} {card.value}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative' }}>
          <button onClick={() => { setShowForm(false); setEditingId(null); }}
            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted-dark)' }}>
            <X size={20} />
          </button>
          <h3 style={{ margin: '0 0 1.5rem' }}>{editingId ? '✏️ Sửa thông tin nhân viên' : '➕ Thêm nhân viên mới'}</h3>
          <form style={{ display: 'grid', gap: '1rem' }} onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Họ và tên *</label>
                <input placeholder="Nguyễn Văn A" required value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Số điện thoại</label>
                <input placeholder="0901234567" value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })} style={inputStyle} />
              </div>
            </div>
            {!editingId && (
              <div>
                <label style={labelStyle}>Email *</label>
                <input type="email" placeholder="nhanvien@store.com" required value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })} style={inputStyle} />
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Vai trò</label>
                <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}
                  style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="cashier">Nhân viên thu ngân</option>
                  <option value="admin">Quản trị viên</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Trạng thái</label>
                <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}
                  style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="active">Đang hoạt động</option>
                  <option value="inactive">Ngừng hoạt động</option>
                </select>
              </div>
            </div>
            {!editingId && (
              <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', fontSize: '0.82rem', color: '#86efac' }}>
                ✅ <strong>Mật khẩu tạm thời sẽ được tạo tự động và gửi vào email của nhân viên.</strong> Nhân viên cần đổi mật khẩu sau lần đăng nhập đầu tiên.
              </div>
            )}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => { setShowForm(false); setEditingId(null); }}
                style={{ background: 'transparent', border: '1px solid var(--color-border-dark)' }}>Hủy</button>
              <button type="submit" className="btn btn-primary" disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Check size={16} /> {saving ? 'Đang lưu...' : (editingId ? 'Cập nhật' : 'Thêm nhân viên')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Nhân viên', 'Email', 'Điện thoại', 'Vai trò', 'Trạng thái', 'Ngày tạo', 'Hành động'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ ...tdStyle, textAlign: 'center', color: 'var(--color-text-muted-dark)' }}>⏳ Đang tải...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan="7" style={{ ...tdStyle, textAlign: 'center', color: 'var(--color-text-muted-dark)' }}>
                Chưa có nhân viên nào. Nhấn "Thêm Nhân Viên" để bắt đầu.
              </td></tr>
            ) : (
              employees.map(emp => (
                <tr key={emp.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '50%',
                        background: emp.role === 'admin' ? 'rgba(245,158,11,0.2)' : 'rgba(99,102,241,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: emp.role === 'admin' ? '#fbbf24' : '#a5b4fc', fontWeight: '700'
                      }}>
                        {emp.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span style={{ fontWeight: '600' }}>{emp.name}</span>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, fontSize: '0.85rem', color: 'var(--color-text-muted-dark)' }}>{emp.email || '—'}</td>
                  <td style={{ ...tdStyle, fontSize: '0.85rem' }}>{emp.phone || '—'}</td>
                  <td style={tdStyle}>
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: '5px', width: 'fit-content',
                      background: emp.role === 'admin' ? 'rgba(245,158,11,0.15)' : 'rgba(99,102,241,0.15)',
                      color: emp.role === 'admin' ? '#fbbf24' : '#a5b4fc',
                      padding: '0.25rem 0.7rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '600'
                    }}>
                      {emp.role === 'admin' ? <Shield size={12} /> : <User size={12} />}
                      {emp.role === 'admin' ? 'Admin' : 'Thu ngân'}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <button onClick={() => toggleStatus(emp)} style={{
                      background: emp.status === 'active' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                      color: emp.status === 'active' ? '#10b981' : '#f87171',
                      border: `1px solid ${emp.status === 'active' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                      borderRadius: '20px', padding: '0.25rem 0.8rem',
                      fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer',
                    }}>
                      {emp.status === 'active' ? '● Hoạt động' : '● Ngừng'}
                    </button>
                  </td>
                  <td style={{ ...tdStyle, fontSize: '0.82rem', color: 'var(--color-text-muted-dark)' }}>
                    {emp.createdAt ? new Date(emp.createdAt).toLocaleDateString('vi-VN') : '—'}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button onClick={() => handleResetPassword(emp.id, emp.name, emp.email)} className="btn"
                        title="Reset mật khẩu" style={{ padding: '0.4rem 0.7rem', background: 'rgba(245,158,11,0.1)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)' }}>
                        <RotateCw size={15} />
                      </button>
                      <button onClick={() => openEdit(emp)} className="btn"
                        style={{ padding: '0.4rem 0.7rem', background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' }}>
                        <Edit size={15} />
                      </button>
                      <button onClick={() => handleDelete(emp.id, emp.name)} className="btn"
                        style={{ padding: '0.4rem 0.7rem', background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }}>
                        <Trash2 size={15} />
                      </button>
                    </div>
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

const inputStyle = {
  padding: '0.8rem 1rem',
  borderRadius: '8px',
  border: '1px solid var(--color-border-dark)',
  background: 'rgba(255,255,255,0.04)',
  color: 'inherit',
  fontFamily: 'inherit',
  outline: 'none',
  width: '100%',
  boxSizing: 'border-box',
  fontSize: '0.9rem',
};
const labelStyle = {
  display: 'block', fontSize: '0.75rem',
  color: 'var(--color-text-muted-dark)', marginBottom: '0.4rem',
  fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em',
};
const thStyle = {
  padding: '1rem 1.2rem', textAlign: 'left',
  fontSize: '0.78rem', color: 'var(--color-text-muted-dark)',
  fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em',
};
const tdStyle = { padding: '1rem 1.2rem' };
