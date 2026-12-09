import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Star,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import { carService } from '../../services/carService';
import { categoryService } from '../../services/categoryService';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const AdminCars = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [carToDelete, setCarToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCarsAndCategories = async () => {
    try {
      setLoading(true);
      const [carsRes, catsRes] = await Promise.all([
        carService.getCars({ search, category: selectedCategory, limit: 100 }),
        categoryService.getCategories(),
      ]);
      setCars(carsRes.cars || []);
      setCategories(catsRes.categories || []);
    } catch (err) {
      error(err.message || 'Failed to fetch cars');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarsAndCategories();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCarsAndCategories();
  };

  const handleToggleAvailability = async (car) => {
    try {
      const res = await carService.toggleAvailability(car._id);
      success(res.message);
      setCars((prev) =>
        prev.map((c) => (c._id === car._id ? { ...c, availability: res.availability } : c))
      );
    } catch (err) {
      error(err.message || 'Failed to update car availability');
    }
  };

  const handleDeleteClick = (car) => {
    setCarToDelete(car);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!carToDelete) return;
    try {
      setIsDeleting(true);
      await carService.deleteCar(carToDelete._id);
      success('Vehicle has been removed from the fleet.');
      setDeleteModalOpen(false);
      setCars((prev) => prev.filter((c) => c._id !== carToDelete._id));
    } catch (err) {
      error(err.message || 'Failed to delete car');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top action header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Inventory Management
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
            All Vehicles ({cars.length})
          </h1>
        </div>

        <Link to="/admin/add-car" className="btn btn-primary btn-sm">
          <Plus size={16} /> Add New Vehicle
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '16px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: 1, minWidth: '260px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '36px', paddingBottom: '8px', paddingTop: '8px' }}
              placeholder="Search by brand, model, name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-secondary btn-sm">
            Search
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <select
            className="form-select"
            style={{ width: 'auto', padding: '8px 12px' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Cars Data Table */}
      {loading ? (
        <LoadingSpinner text="Loading vehicle fleet..." />
      ) : cars.length === 0 ? (
        <EmptyState
          icon={Car}
          title="No vehicles found in database"
          description="Start building your vehicle fleet by clicking Add New Vehicle."
          actionText="Add New Vehicle"
          actionLink="/admin/add-car"
        />
      ) : (
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Category</th>
                <th>Specs</th>
                <th>Price / Day</th>
                <th>Status</th>
                <th>Trips</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => {
                const img = car.images?.[0] ? getImageUrl(car.images[0]) : null;

                return (
                  <tr key={car._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div
                          style={{
                            width: '64px',
                            height: '46px',
                            borderRadius: '8px',
                            backgroundColor: '#0a0e17',
                            overflow: 'hidden',
                            flexShrink: 0,
                            border: '1px solid rgba(255,255,255,0.1)',
                          }}
                        >
                          {img ? (
                            <img src={img} alt={car.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                              <Car size={18} color="#64748b" />
                            </div>
                          )}
                        </div>
                        <div>
                          <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>
                            {car.brand} {car.name}
                          </strong>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>
                            {car.model} • {car.year} {car.isFeatured ? '★ Featured' : ''}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge badge-gold">
                        {typeof car.category === 'object' ? car.category?.name : car.category}
                      </span>
                    </td>

                    <td>
                      <span style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                        {car.fuelType} • {car.transmission} • {car.seats} Seats
                      </span>
                    </td>

                    <td>
                      <strong style={{ color: '#f59e0b', fontSize: '1rem', fontFamily: 'Outfit, sans-serif' }}>
                        ₹{car.pricePerDay?.toLocaleString()}
                      </strong>
                    </td>

                    <td>
                      <button
                        onClick={() => handleToggleAvailability(car)}
                        className={`badge ${car.availability ? 'badge-available' : 'badge-unavailable'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        title="Click to toggle availability"
                      >
                        {car.availability ? 'Available' : 'Rented/Off'}
                      </button>
                    </td>

                    <td>
                      <span style={{ fontSize: '0.9rem', color: '#94a3b8', fontWeight: 600 }}>
                        {car.totalTrips || 0}
                      </span>
                    </td>

                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Link
                          to={`/cars/${car._id}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(255,255,255,0.05)',
                            color: '#94a3b8',
                            display: 'flex',
                          }}
                          title="View on site"
                        >
                          <Eye size={15} />
                        </Link>

                        <Link
                          to={`/admin/add-car?id=${car._id}`}
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(59,130,246,0.15)',
                            color: '#60a5fa',
                            display: 'flex',
                          }}
                          title="Edit vehicle"
                        >
                          <Edit2 size={15} />
                        </Link>

                        <button
                          onClick={() => handleDeleteClick(car)}
                          style={{
                            padding: '6px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(239,68,68,0.15)',
                            color: '#ef4444',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                          }}
                          title="Delete vehicle"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        title="Delete Vehicle"
        message={`Are you sure you want to permanently delete ${carToDelete?.brand || ''} ${carToDelete?.name || ''} from the database? This action cannot be undone.`}
        confirmText="Yes, Delete Car"
        isDanger
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
};

export default AdminCars;
