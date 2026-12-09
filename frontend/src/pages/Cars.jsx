import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Car, SlidersHorizontal, ArrowUpDown, RefreshCw } from 'lucide-react';
import { carService } from '../services/carService';
import { categoryService } from '../services/categoryService';
import CarCard from '../components/cars/CarCard';
import CarFilters from '../components/cars/CarFilters';
import BookingModal from '../components/cars/BookingModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

const Cars = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [cars, setCars] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [totalCars, setTotalCars] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    fuelType: searchParams.get('fuelType') || '',
    transmission: searchParams.get('transmission') || '',
    seats: searchParams.get('seats') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    availability: searchParams.get('availability') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
    page: parseInt(searchParams.get('page') || '1', 10),
  });

  // Mobile filters drawer toggle
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Booking modal state
  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);

  // Fetch categories once on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await categoryService.getCategories();
        setCategories(res.categories || []);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch cars whenever filters change
  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const queryParams = { ...filters };
        if (!queryParams.search) delete queryParams.search;
        if (!queryParams.category) delete queryParams.category;
        if (!queryParams.brand) delete queryParams.brand;
        if (!queryParams.fuelType) delete queryParams.fuelType;
        if (!queryParams.transmission) delete queryParams.transmission;
        if (!queryParams.seats) delete queryParams.seats;
        if (!queryParams.maxPrice) delete queryParams.maxPrice;
        if (!queryParams.availability) delete queryParams.availability;

        const res = await carService.getCars(queryParams);
        setCars(res.cars || []);
        setTotalCars(res.totalCars || 0);
        setTotalPages(res.totalPages || 1);
        setBrands(res.brands || []);
      } catch (err) {
        console.error('Failed to load cars', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1, // reset to page 1 on filter modification
    }));
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: '',
      brand: '',
      fuelType: '',
      transmission: '',
      seats: '',
      maxPrice: '',
      availability: '',
      sortBy: 'newest',
      page: 1,
    });
    setSearchParams({});
  };

  return (
    <div style={{ minHeight: '100vh', padding: '40px 0 80px', backgroundColor: '#090d16' }}>
      <div className="container">
        {/* Top Header Banner */}
        <div style={{ marginBottom: '36px' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Our Fleet Collection
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#ffffff', marginTop: '4px' }}>
            Available Rental Vehicles
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '1rem', marginTop: '6px' }}>
            Choose from high-performance sedans, luxury SUVs, and economic city cars.
          </p>
        </div>

        {/* Layout: Sidebar + Cars Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }} className="cars-page-layout">
          {/* Mobile Filter Toggle Button */}
          <button
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
            className="btn btn-secondary mobile-filter-btn"
            style={{ width: '100%', justifyContent: 'center', marginBottom: '10px' }}
          >
            <SlidersHorizontal size={18} color="#f59e0b" />
            <span>{mobileFilterOpen ? 'Hide Filters' : 'Show Filters & Search'}</span>
          </button>

          {/* Filter Sidebar */}
          <aside className={`filter-sidebar-wrapper ${mobileFilterOpen ? 'is-open' : ''}`}>
            <CarFilters
              filters={filters}
              categories={categories}
              brands={brands}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
            />
          </aside>

          {/* Cars Content Column */}
          <main>
            {/* Sorting and Results count header */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                padding: '16px 20px',
                backgroundColor: 'rgba(20, 30, 51, 0.7)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                marginBottom: '28px',
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '0.95rem' }}>
                Showing <strong style={{ color: '#ffffff' }}>{cars.length}</strong> of{' '}
                <strong style={{ color: '#f59e0b' }}>{totalCars}</strong> vehicles
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.875rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ArrowUpDown size={14} /> Sort By:
                </span>
                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '8px 14px', fontSize: '0.875rem' }}
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                >
                  <option value="newest">Newest Fleet</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>

            {/* List / Grid display */}
            {loading ? (
              <LoadingSpinner text="Searching available vehicles..." />
            ) : cars.length === 0 ? (
              <EmptyState
                icon={Car}
                title="No cars match your search"
                description="Try adjusting your filter options, clearing search terms, or resetting filters."
                actionText="Reset All Filters"
                onActionClick={handleResetFilters}
              />
            ) : (
              <>
                <div className="car-grid">
                  {cars.map((car) => (
                    <CarCard
                      key={car._id}
                      car={car}
                      onBookNow={(selected) => setSelectedCarForBooking(selected)}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '40px' }}>
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => handleFilterChange('page', i + 1)}
                        className={`btn ${filters.page === i + 1 ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        style={{ minWidth: '40px' }}
                      >
                        {i + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Booking Modal */}
      {selectedCarForBooking && (
        <BookingModal
          car={selectedCarForBooking}
          isOpen={!!selectedCarForBooking}
          onClose={() => setSelectedCarForBooking(null)}
        />
      )}

      {/* Responsive layout styles */}
      <style>{`
        @media (min-width: 960px) {
          .cars-page-layout {
            grid-template-columns: 280px 1fr !important;
          }
          .mobile-filter-btn {
            display: none !important;
          }
          .filter-sidebar-wrapper {
            display: block !important;
          }
        }
        @media (max-width: 959px) {
          .filter-sidebar-wrapper {
            display: none;
          }
          .filter-sidebar-wrapper.is-open {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Cars;
