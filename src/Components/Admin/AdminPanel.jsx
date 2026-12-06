import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchBlouses, deleteBlouse, updateBlouse } from '../../lib/db';
import { useAuth } from '../../contexts/AuthContext';
import BlouseForm from './BlouseForm';
import './AdminPanel.css';

const AdminPanel = () => {
  const [blouses, setBlouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editBlouse, setEditBlouse] = useState(null);
  const [activeTab, setActiveTab] = useState('catalogue');
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const loadBlouses = async () => {
    setLoading(true);
    const { data } = await fetchBlouses();
    setBlouses(data || []);
    setLoading(false);
  };

  useEffect(() => { loadBlouses(); }, []);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await deleteBlouse(id);
    loadBlouses();
  };

  const handleEdit = (blouse) => {
    setEditBlouse(blouse);
    setShowForm(true);
  };

  const handleAdd = () => {
    setEditBlouse(null);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditBlouse(null);
    loadBlouses();
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  const handleToggleStock = async (blouse) => {
    await updateBlouse(blouse.id, { stockOver: !blouse.stockOver });
    loadBlouses();
  };

  // Summary stats
  const totalStock = blouses.reduce((sum, b) => sum + (b.stock || 0), 0);
  const totalSold = blouses.reduce((sum, b) => sum + (b.sold || 0), 0);
  const outOfStock = blouses.filter(b => b.stockOver || b.stock === 0).length;

  return (
    <div className="ap-root">
      <header className="ap-header">
        <div className="ap-header-left">
          <span className="ap-brand">MuruganTex</span>
          <span className="ap-divider">|</span>
          <span className="ap-title">Admin Panel</span>
        </div>
        <div className="ap-header-right">
          <button className="ap-btn-add" onClick={handleAdd}>+ Add Blouse</button>
          <button className="ap-btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="ap-main">
        {/* Summary Stats */}
        <div className="ap-stats-row">
          <div className="ap-stat-card">
            <span className="ap-stat-value">{blouses.length}</span>
            <span className="ap-stat-label">Total Blouses</span>
          </div>
          <div className="ap-stat-card">
            <span className="ap-stat-value">{totalStock}</span>
            <span className="ap-stat-label">Stock Left</span>
          </div>
          <div className="ap-stat-card ap-stat-sold">
            <span className="ap-stat-value">{totalSold}</span>
            <span className="ap-stat-label">Total Sold</span>
          </div>
          <div className="ap-stat-card ap-stat-warn">
            <span className="ap-stat-value">{outOfStock}</span>
            <span className="ap-stat-label">Out of Stock</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="ap-tabs">
          <button
            className={`ap-tab ${activeTab === 'catalogue' ? 'active' : ''}`}
            onClick={() => setActiveTab('catalogue')}
          >
            Catalogue
          </button>
          <button
            className={`ap-tab ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            Inventory & Sales
          </button>
        </div>

        {loading ? (
          <div className="ap-loading">
            <div className="ap-spinner" />
            <span>Loading catalogue…</span>
          </div>
        ) : blouses.length === 0 ? (
          <div className="ap-empty">
            <div className="ap-empty-icon">🧵</div>
            <p>No blouses yet.</p>
            <p className="ap-empty-sub">Click "+ Add Blouse" to add your first listing.</p>
          </div>
        ) : activeTab === 'catalogue' ? (
          <>
            <div className="ap-section-head">
              <div>
                <h2 className="ap-section-title">Blouse Catalogue</h2>
                <p className="ap-section-sub">Manage your blouse listings</p>
              </div>
              <span className="ap-count">{blouses.length} item{blouses.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="ap-grid">
              {blouses.map(blouse => {
                const firstColor = blouse.colors?.[0];
                const img = firstColor?.images?.[0];
                const isStockOver = blouse.stockOver || blouse.stock === 0;
                return (
                  <div className="ap-card" key={blouse.id}>
                    <div className="ap-card-img-wrap">
                      {img
                        ? <img src={img} alt={blouse.name} className="ap-card-img" />
                        : <div className="ap-card-no-img">No Image</div>
                      }
                      {blouse.badge && (
                        <span className={`ap-badge ${blouse.badge === 'BESTSELLER' ? 'ap-badge-bs' : 'ap-badge-new'}`}>
                          {blouse.badge}
                        </span>
                      )}
                      {isStockOver && (
                        <span className="ap-badge-stock-over">Stock Over</span>
                      )}
                    </div>
                    <div className="ap-card-body">
                      <p className="ap-card-name">{blouse.name}</p>
                      <p className="ap-card-fabric">{blouse.fabric}</p>
                      <div className="ap-card-colors">
                        {blouse.colors?.map(c => (
                          <span
                            key={c.name}
                            className="ap-color-dot"
                            style={{ background: c.hex }}
                            title={c.name}
                          />
                        ))}
                        {blouse.colors?.length > 0 && (
                          <span className="ap-color-count">
                            {blouse.colors.length} colour{blouse.colors.length !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <div className="ap-card-stock-row">
                        <span className="ap-stock-info">
                          <span className="ap-stock-num">{blouse.stock ?? 0}</span> left
                        </span>
                        <span className="ap-sold-info">
                          <span className="ap-sold-num">{blouse.sold ?? 0}</span> sold
                        </span>
                      </div>
                    </div>
                    <div className="ap-card-actions">
                      <button className="ap-btn-edit" onClick={() => handleEdit(blouse)}>Edit</button>
                      <button
                        className={`ap-btn-stock ${isStockOver ? 'ap-btn-instock' : 'ap-btn-stockover'}`}
                        onClick={() => handleToggleStock(blouse)}
                        title={isStockOver ? 'Mark as In Stock' : 'Mark as Stock Over'}
                      >
                        {isStockOver ? 'In Stock' : 'Stock Over'}
                      </button>
                      <button className="ap-btn-del" onClick={() => handleDelete(blouse.id, blouse.name)}>Delete</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="ap-section-head">
              <div>
                <h2 className="ap-section-title">Inventory & Sales</h2>
                <p className="ap-section-sub">Track stock levels and pieces sold</p>
              </div>
              <span className="ap-count">{blouses.length} item{blouses.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="ap-inv-table-wrap">
              <table className="ap-inv-table">
                <thead>
                  <tr>
                    <th>Blouse</th>
                    <th>Fabric</th>
                    <th>Colours</th>
                    <th>Stock Left</th>
                    <th>Sold</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blouses.map(blouse => {
                    const isStockOver = blouse.stockOver || blouse.stock === 0;
                    const firstColor = blouse.colors?.[0];
                    const img = firstColor?.images?.[0];
                    return (
                      <tr key={blouse.id} className={isStockOver ? 'ap-inv-row-out' : ''}>
                        <td>
                          <div className="ap-inv-name-cell">
                            {img && <img src={img} alt={blouse.name} className="ap-inv-thumb" />}
                            <span>{blouse.name}</span>
                          </div>
                        </td>
                        <td className="ap-inv-fabric">{blouse.fabric}</td>
                        <td>
                          <div className="ap-inv-colors">
                            {blouse.colors?.map(c => (
                              <span key={c.name} className="ap-color-dot" style={{ background: c.hex }} title={c.name} />
                            ))}
                          </div>
                        </td>
                        <td>
                          <span className={`ap-inv-stock ${isStockOver ? 'zero' : blouse.stock <= 5 ? 'low' : 'ok'}`}>
                            {blouse.stock ?? 0}
                          </span>
                        </td>
                        <td>
                          <span className="ap-inv-sold">{blouse.sold ?? 0}</span>
                        </td>
                        <td>
                          <span className={`ap-inv-status ${isStockOver ? 'out' : 'in'}`}>
                            {isStockOver ? 'Stock Over' : 'In Stock'}
                          </span>
                        </td>
                        <td>
                          <div className="ap-inv-actions">
                            <button className="ap-btn-edit" onClick={() => handleEdit(blouse)}>Edit</button>
                            <button
                              className={`ap-btn-stock ${isStockOver ? 'ap-btn-instock' : 'ap-btn-stockover'}`}
                              onClick={() => handleToggleStock(blouse)}
                            >
                              {isStockOver ? 'Mark In Stock' : 'Mark Over'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {showForm && (
        <BlouseForm blouse={editBlouse} onClose={handleFormClose} />
      )}
    </div>
  );
};

export default AdminPanel;
