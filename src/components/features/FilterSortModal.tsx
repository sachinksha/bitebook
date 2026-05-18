import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { FilterConfig, SortConfig, MealType, MadeByType, OrderType, SortField, SortDirection } from '../../types';
import './FilterSortModal.css';

interface AvailableData {
  meals: string[];
  madeByTypes: string[];
  orderTypes: string[];
  foods: string[];
}

interface FilterSortModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterConfig;
  sort: SortConfig;
  onApply: (filters: FilterConfig, sort: SortConfig) => void;
  availableData: AvailableData;
}

export function FilterSortModal({
  isOpen,
  onClose,
  filters,
  sort,
  onApply,
  availableData,
}: FilterSortModalProps) {
  const [localFilters, setLocalFilters] = useState<FilterConfig>(filters);
  const [localSort, setLocalSort] = useState<SortConfig>(sort);
  const [foodSearch, setFoodSearch] = useState<string>(filters.foodSearch);
  const [foodSuggestions, setFoodSuggestions] = useState<string[]>([]);

  useEffect(() => {
    setLocalFilters(filters);
    setFoodSearch(filters.foodSearch);
  }, [isOpen, filters]);

  useEffect(() => {
    setLocalSort(sort);
  }, [isOpen, sort]);

  const handleFoodSearchChange = (value: string): void => {
    setFoodSearch(value);
    if (value.length > 0) {
      const matches = availableData.foods.filter((food) =>
        food.toLowerCase().includes(value.toLowerCase()),
      );
      setFoodSuggestions(matches.slice(0, 5));
    } else {
      setFoodSuggestions([]);
    }
  };

  const handleApply = (): void => {
    onApply({ ...localFilters, foodSearch }, localSort);
    onClose();
  };

  const handleClear = (): void => {
    setLocalFilters({ mealType: null, madeByType: null, orderType: null, foodSearch: '' });
    setLocalSort({ field: 'date', direction: 'desc' });
    setFoodSearch('');
    setFoodSuggestions([]);
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <div className="filter-sort-modal-overlay" onClick={onClose} />
      <div className="filter-sort-modal">
        <div className="filter-sort-modal-header">
          <h2>Filter & Sort</h2>
          <button className="filter-sort-close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="filter-sort-modal-content">
          <div className="filter-sort-section">
            <h3 className="filter-sort-section-title">Filters</h3>

            <div className="filter-sort-group">
              <label className="filter-sort-label">Meal Type</label>
              <div className="filter-sort-button-group">
                {(['All', 'Breakfast', 'Lunch', 'Dinner'] as const).map((meal) => (
                  <button
                    key={meal}
                    className={`filter-sort-pill ${
                      localFilters.mealType === (meal === 'All' ? null : meal)
                        ? 'filter-sort-pill-active'
                        : ''
                    }`}
                    onClick={() =>
                      setLocalFilters((prev) => ({
                        ...prev,
                        mealType: meal === 'All' ? null : (meal as MealType),
                      }))
                    }
                  >
                    {meal}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-sort-group">
              <label className="filter-sort-label">Made By</label>
              <div className="filter-sort-button-group">
                {(['All', 'Person', 'Restaurant'] as const).map((type) => {
                  const val = type === 'All' ? null : (type.toLowerCase() as MadeByType);
                  return (
                    <button
                      key={type}
                      className={`filter-sort-pill ${
                        localFilters.madeByType === val ? 'filter-sort-pill-active' : ''
                      }`}
                      onClick={() =>
                        setLocalFilters((prev) => ({ ...prev, madeByType: val }))
                      }
                    >
                      {type === 'Person' ? '🧑 ' : type === 'Restaurant' ? '🏪 ' : ''}
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {availableData.orderTypes.length > 0 && (
              <div className="filter-sort-group">
                <label className="filter-sort-label">Order Type</label>
                <div className="filter-sort-button-group">
                  {(['All', 'Dine-in', 'Delivery'] as const).map((type) => {
                    const val: OrderType | null =
                      type === 'All' ? null : type === 'Dine-in' ? 'dine-in' : 'delivery';
                    return (
                      <button
                        key={type}
                        className={`filter-sort-pill ${
                          localFilters.orderType === val ? 'filter-sort-pill-active' : ''
                        }`}
                        onClick={() =>
                          setLocalFilters((prev) => ({ ...prev, orderType: val }))
                        }
                      >
                        {type === 'Dine-in' ? '🍽 ' : type === 'Delivery' ? '📦 ' : ''}
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="filter-sort-group">
              <label className="filter-sort-label">Food Search</label>
              <div className="filter-sort-search-input">
                <input
                  type="text"
                  placeholder="Search by dish name..."
                  value={foodSearch}
                  onChange={(e) => handleFoodSearchChange(e.target.value)}
                  className="filter-sort-input"
                />
                {foodSearch && (
                  <button
                    className="filter-sort-clear-input"
                    onClick={() => handleFoodSearchChange('')}
                  >
                    ✕
                  </button>
                )}
                {foodSuggestions.length > 0 && (
                  <div className="filter-sort-suggestions">
                    {foodSuggestions.map((food) => (
                      <div
                        key={food}
                        className="filter-sort-suggestion-item"
                        onClick={() => {
                          setFoodSearch(food);
                          setFoodSuggestions([]);
                        }}
                      >
                        {food}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="filter-sort-section">
            <h3 className="filter-sort-section-title">Sort</h3>

            <div className="filter-sort-group">
              <label className="filter-sort-label">Sort By</label>
              <div className="filter-sort-button-group">
                {(
                  [
                    { value: 'date', label: 'Date' },
                    { value: 'mealType', label: 'Meal Type' },
                    { value: 'madeBy', label: 'Made By' },
                    { value: 'dish', label: 'Dish' },
                  ] as { value: SortField; label: string }[]
                ).map((option) => (
                  <button
                    key={option.value}
                    className={`filter-sort-pill ${
                      localSort.field === option.value ? 'filter-sort-pill-active' : ''
                    }`}
                    onClick={() =>
                      setLocalSort((prev) => ({ ...prev, field: option.value }))
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-sort-group">
              <label className="filter-sort-label">Direction</label>
              <div className="filter-sort-button-group">
                {(
                  [
                    { value: 'desc', label: '↓ Descending' },
                    { value: 'asc', label: '↑ Ascending' },
                  ] as { value: SortDirection; label: string }[]
                ).map((option) => (
                  <button
                    key={option.value}
                    className={`filter-sort-pill ${
                      localSort.direction === option.value ? 'filter-sort-pill-active' : ''
                    }`}
                    onClick={() =>
                      setLocalSort((prev) => ({ ...prev, direction: option.value }))
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="filter-sort-modal-actions">
          <button className="filter-sort-btn filter-sort-btn-clear" onClick={handleClear}>
            Clear All
          </button>
          <button className="filter-sort-btn filter-sort-btn-apply" onClick={handleApply}>
            Apply
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}
