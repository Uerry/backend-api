import React, { useState, useEffect } from 'react';
import { ProductService } from '../services/api';
import { Plus, Trash2, Edit, Search, Filter, X, Check } from 'lucide-react';

const EMPTY_FORM = { name: '', price: '', quantity: '', category: '', cost_price: '', low_stock_threshold: '10' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadProducts(); }, []);

  useEffect(() => {
    let result = products;
    if (searchText) {
      result = result.filter(p =>
        p.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    if (selectedCategory !== 'all') {
      result = result.filter(p => p.category === selectedCategory);
    }
    setFiltered(result);
  }, [products, searchText, selectedCategory]);

  const categories = ['all', ...new Set(products.map(p => p.category).filter(Boolean))];

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await ProductService.getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.warn('Lấy sản phẩm lỗi', e);
    }
    setLoading(false);
  };

  const openAdd = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setFormData({
      name: p.name || '',
      price: p.price?.toString() || '',
      quantity: p.quantity?.toString() || '',
      category: p.category || '',
      cost_price: p.cost_price?.toString() || '',
      low_stock_threshold: p.low_stock_threshold?.toString() || '10',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        category: formData.category,
        cost_price: Number(formData.cost_price) || 0,
        low_stock_threshold: Number(formData.low_stock_threshold) || 10,
      };

      if (editingId) {
        await ProductService.updateProduct(editingId, payload);
      } else {
        await ProductService.createProduct(payload);
      }
      setShowForm(false);
      setFormData(EMPTY_FORM);
      setEditingId(null);
      loadProducts();
    } catch (e) {
      alert('Lỗi khi lưu sản phẩm: ' + e.message);
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa sản phẩm này?')) {
      try {
        await ProductService.deleteProduct(id);
        loadProducts();
      } catch (e) {
        alert('Xóa thất bại');
      }
    }
  };

  const isLowStock = (p) => (p.quantity || 0) <= (p.low_stock_threshold || 10);
  const isOutOfStock = (p) => (p.quantity || 0) === 0;

  const profit = (p) => {
    if (!p.cost_price || !p.price) return null;
    const margin = ((p.price - p.cost_price) / p.price * 100).toFixed(0);
    return `${margin}%`;
  };

  return (
    <div className="animate-slide-up">
      <header className="topbar" style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">Quản lý Sản phẩm</h1>
        <button className="btn btn-primary" onClick={openAdd} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} /> Thêm Sản Phẩm
        </button>
      </header>

      {/* Search + Filter */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted-dark)' }} />
          <input
            placeholder="Tìm kiếm sản phẩm..."
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            style={{ ...inputStyle, paddingLeft: '2.5rem', width: '100%', boxSizing: 'border-box' }}
          />
          {searchText && (
            <X size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: 'var(--color-text-muted-dark)' }}
              onClick={() => setSearchText('')} />
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Filter size={16} style={{ color: 'var(--color-text-muted-dark)' }} />
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="btn"
              style={{
                padding: '0.4rem 0.9rem',
                fontSize: '0.8rem',
                background: selectedCategory === cat ? 'var(--color-primary)' : 'transparent',
                color: selectedCategory === cat ? 'white' : 'var(--color-text-muted-dark)',
                border: `1px solid ${selectedCategory === cat ? 'var(--color-primary)' : 'var(--color-border-dark)'}`,
                borderRadius: '20px',
              }}
            >
              {cat === 'all' ? 'Tất cả' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Form Thêm/Sửa */}
      {showForm && (
        <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', position: 'relative' }}>
          <button onClick={() => { setShowForm(false); setEditingId(null); }}
            style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted-dark)' }}>
            <X size={20} />
          </button>
          <h3 style={{ margin: '0 0 1.5rem' }}>{editingId ? '✏️ Sửa Sản Phẩm' : '➕ Thêm Sản Phẩm Mới'}</h3>
          <form style={{ display: 'grid', gap: '1rem' }} onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Tên sản phẩm *</label>
                <input placeholder="VD: Nước suối Lavie 500ml" required value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Danh mục *</label>
                <input placeholder="VD: Đồ uống" required value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={labelStyle}>Giá bán (đ) *</label>
                <input type="number" placeholder="15000" required value={formData.price}
                  onChange={e => setFormData({ ...formData, price: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Giá vốn (đ)</label>
                <input type="number" placeholder="10000" value={formData.cost_price}
                  onChange={e => setFormData({ ...formData, cost_price: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Số lượng tồn *</label>
                <input type="number" placeholder="100" required value={formData.quantity}
                  onChange={e => setFormData({ ...formData, quantity: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cảnh báo tồn thấp</label>
                <input type="number" placeholder="10" value={formData.low_stock_threshold}
                  onChange={e => setFormData({ ...formData, low_stock_threshold: e.target.value })} style={inputStyle} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" className="btn" onClick={() => { setShowForm(false); setEditingId(null); }}
                style={{ background: 'transparent', border: '1px solid var(--color-border-dark)' }}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Check size={16} /> {saving ? 'Đang lưu...' : (editingId ? 'Cập nhật' : 'Thêm sản phẩm')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Summary */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', fontSize: '0.82rem', color: 'var(--color-text-muted-dark)' }}>
        <span>📦 {filtered.length} sản phẩm</span>
        <span>⚠️ {filtered.filter(isLowStock).length} sắp hết</span>
        <span>❌ {filtered.filter(isOutOfStock).length} hết hàng</span>
      </div>

      {/* Table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.03)' }}>
              {['Tên Sản phẩm', 'Danh mục', 'Giá bán', 'Giá vốn', 'Biên lợi nhuận', 'Tồn kho', 'Hành động'].map(h => (
                <th key={h} style={{ ...thStyle }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ ...tdStyle, textAlign: 'center', color: 'var(--color-text-muted-dark)' }}>⏳ Đang tải...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan="7" style={{ ...tdStyle, textAlign: 'center', color: 'var(--color-text-muted-dark)' }}>Không có sản phẩm</td></tr>
            ) : (
              filtered.map(p => (
                <tr key={p.id} style={{ borderTop: '1px solid rgba(255,255,255,0.05)', opacity: isOutOfStock(p) ? 0.7 : 1 }}>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: '600' }}>{p.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted-dark)' }}>#{p.id?.substring(0, 8)}</div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      background: 'rgba(99,102,241,0.15)', color: '#a5b4fc',
                      padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.78rem'
                    }}>{p.category || '—'}</span>
                  </td>
                  <td style={{ ...tdStyle, color: 'var(--color-primary)', fontWeight: '600' }}>
                    {(p.price || 0).toLocaleString()}đ
                  </td>
                  <td style={{ ...tdStyle, color: 'var(--color-text-muted-dark)', fontSize: '0.85rem' }}>
                    {p.cost_price ? `${p.cost_price.toLocaleString()}đ` : '—'}
                  </td>
                  <td style={tdStyle}>
                    {profit(p) ? (
                      <span style={{
                        background: 'rgba(16,185,129,0.15)', color: '#10b981',
                        padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '700'
                      }}>{profit(p)}</span>
                    ) : '—'}
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      background: isOutOfStock(p) ? 'rgba(239,68,68,0.15)' : isLowStock(p) ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.12)',
                      color: isOutOfStock(p) ? '#f87171' : isLowStock(p) ? '#fbbf24' : '#34d399',
                      padding: '0.25rem 0.7rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700',
                    }}>
                      {isOutOfStock(p) ? '❌ Hết hàng' : isLowStock(p) ? `⚠️ Còn ${p.quantity}` : p.quantity}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button onClick={() => openEdit(p)} className="btn"
                        style={{ padding: '0.4rem 0.7rem', background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' }}>
                        <Edit size={15} />
                      </button>
                      <button onClick={() => handleDelete(p.id)} className="btn"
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
  display: 'block',
  fontSize: '0.75rem',
  color: 'var(--color-text-muted-dark)',
  marginBottom: '0.4rem',
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};
const thStyle = {
  padding: '1rem 1.2rem',
  textAlign: 'left',
  fontSize: '0.78rem',
  color: 'var(--color-text-muted-dark)',
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
};
const tdStyle = { padding: '1rem 1.2rem' };
