import { useState, useMemo, useCallback } from 'react';
import type { MealEntry, FilterConfig, SortConfig, MealEntryUpdate } from '../../types';
import { THEME } from '../../styles/theme';
import { fmtWday, fmtShort } from '../../utils/dateUtils';
import { useApp, useToastCtx } from '../../context/contexts';
import { Card, SectionHeading, Btn, Badge, EmptyState } from '../primitives/index';
import { EditModal, FilterSortModal } from '../features/index';
import { useFilter } from '../../hooks/useFilter';
import { useSort } from '../../hooks/useSort';
import './HistoryView.css';

const MEAL_ICONS: Record<string, string> = { Breakfast: '🌅', Lunch: '☀️', Dinner: '🌙' };

interface EntryCardProps {
  row: MealEntry;
  onEdit: (id: string) => void;
  onDelete: (entry: MealEntry) => void;
  onQuickEdit: (entry: MealEntry, field: keyof MealEntry, value: string) => void;
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
}

function EntryCard({ row, onEdit, onDelete, onQuickEdit, expandedId, setExpandedId }: EntryCardProps) {
  const entryId = `${row.date}-${row.meal}`;
  const isExpanded = expandedId === entryId;

  return (
    <div className="history-entry-card">
      <div
        className="history-entry-header"
        onClick={() => setExpandedId(isExpanded ? null : entryId)}
      >
        <span className="history-entry-icon">{MEAL_ICONS[row.meal]}</span>
        <span className="history-entry-name">{row.meal}</span>
        <Badge type={row.type} />
        {row.dish && <span className="history-entry-dish">{row.dish}</span>}
        <button className="history-expand-btn">{isExpanded ? '▼' : '▶'}</button>
      </div>

      {isExpanded && (
        <div className="history-entry-details">
          {row.preparedBy && (
            <div className="history-detail-row">
              <span className="history-detail-label">By:</span>
              <span className="history-detail-value">{row.preparedBy}</span>
            </div>
          )}
          {row.type === 'Ordered' && (
            <>
              <div className="history-detail-row">
                <span className="history-detail-label">Made by:</span>
                <select
                  value={row.madeByType}
                  onChange={(e) => onQuickEdit(row, 'madeByType', e.target.value)}
                  className="history-detail-select"
                >
                  <option value="person">🧑 Person</option>
                  <option value="restaurant">🏪 Restaurant</option>
                </select>
              </div>
              <div className="history-detail-row">
                <span className="history-detail-label">Order type:</span>
                <select
                  value={row.orderType}
                  onChange={(e) => onQuickEdit(row, 'orderType', e.target.value)}
                  className="history-detail-select"
                >
                  <option value="dine-in">🍽 Dine-in</option>
                  <option value="delivery">📦 Delivery</option>
                </select>
              </div>
            </>
          )}
          <div className="history-detail-actions">
            <button onClick={() => onEdit(row.id)} className="history-detail-btn">
              ✏️ Edit
            </button>
            <button
              onClick={() => onDelete(row)}
              className="history-detail-btn history-detail-btn-delete"
            >
              🗑️ Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function HistoryView() {
  const { data, updateEntry, deleteEntry } = useApp();
  const { show } = useToastCtx();
  const [editIdx, setEditIdx] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<FilterConfig>({
    mealType: null,
    madeByType: null,
    orderType: null,
    foodSearch: '',
  });
  const [sort, setSort] = useState<SortConfig>({ field: 'date', direction: 'desc' });

  const filteredData = useFilter(data, filters);
  const sortedData = useSort(filteredData, sort);

  const availableData = useMemo(() => {
    const meals = new Set<string>();
    const madeByTypes = new Set<string>();
    const orderTypes = new Set<string>();
    const foods = new Set<string>();

    data.forEach((entry) => {
      if (entry.meal) meals.add(entry.meal);
      if (entry.madeByType) madeByTypes.add(entry.madeByType);
      if (entry.type === 'Ordered' && entry.orderType) orderTypes.add(entry.orderType);
      if (entry.dish) foods.add(entry.dish);
    });

    return {
      meals: Array.from(meals),
      madeByTypes: Array.from(madeByTypes),
      orderTypes: Array.from(orderTypes),
      foods: Array.from(foods).sort(),
    };
  }, [data]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, MealEntry[]> = {};
    sortedData.forEach((entry) => {
      if (groups[entry.date] == null) groups[entry.date] = [];
      groups[entry.date]!.push(entry);
    });

    const dateGroups = Object.entries(groups);

    if (sort.field === 'date') {
      if (sort.direction === 'asc') {
        dateGroups.sort((a, b) => new Date(a[0]).getTime() - new Date(b[0]).getTime());
      } else {
        dateGroups.sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
      }
    } else {
      dateGroups.sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
    }

    return dateGroups;
  }, [sortedData, sort]);

  const handleSave = (idx: string, entry: MealEntryUpdate): void => {
    void updateEntry(idx, entry);
    setEditIdx(null);
    show('Entry updated');
  };

  const handleDel = (entry: MealEntry): void => {
    if (!confirm('Delete this entry?')) return;
    void deleteEntry(entry.id);
    setEditIdx(null);
    show('Deleted', 'error');
  };

  const handleQuickEdit = useCallback(
    (entry: MealEntry, field: keyof MealEntry, value: string): void => {
      void updateEntry(entry.id, { [field]: value });
      show(`${String(field)} updated`);
    },
    [updateEntry, show],
  );

  const activeFilterBadges = useMemo(() => {
    const badges: string[] = [];
    if (filters.mealType != null) badges.push(filters.mealType);
    if (filters.madeByType != null)
      badges.push(filters.madeByType === 'person' ? 'Person' : 'Restaurant');
    if (filters.orderType != null)
      badges.push(filters.orderType === 'dine-in' ? 'Dine-in' : 'Delivery');
    if (filters.foodSearch) badges.push(`"${filters.foodSearch}"`);
    return badges;
  }, [filters]);

  const editEntry = editIdx != null ? data.find((e) => e.id === editIdx) : undefined;

  return (
    <>
      <FilterSortModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        sort={sort}
        onApply={(newFilters, newSort) => {
          setFilters(newFilters);
          setSort(newSort);
        }}
        availableData={availableData}
      />

      <Card>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '12px',
          }}
        >
          <SectionHeading icon="📋" iconBg={THEME.color.creamDark}>
            All Entries
          </SectionHeading>
          <button
            onClick={() => setIsFilterModalOpen(true)}
            className="history-filter-btn"
            title="Filter and sort"
          >
            ⚙️
          </button>
        </div>

        {activeFilterBadges.length > 0 && (
          <div className="history-active-filters">
            {activeFilterBadges.map((badge) => (
              <span key={badge} className="history-filter-badge">
                {badge}
              </span>
            ))}
            <button
              onClick={() => {
                setFilters({
                  mealType: null,
                  madeByType: null,
                  orderType: null,
                  foodSearch: '',
                });
                setSort({ field: 'date', direction: 'desc' });
              }}
              className="history-clear-filters-btn"
            >
              Clear
            </button>
          </div>
        )}

        {sortedData.length === 0 && data.length === 0 ? (
          <EmptyState icon="🍽️" msg="No entries yet — start logging your meals!" />
        ) : sortedData.length === 0 ? (
          <EmptyState icon="🔍" msg="No entries match your filters" />
        ) : (
          <div className="history-list">
            {groupedByDate.map(([date, entries]) => (
              <div key={date} className="history-date-group">
                <div className="history-date-header">
                  <span className="history-date-label">
                    {fmtWday(date)}, {fmtShort(date)}
                  </span>
                  <span className="history-date-count">
                    {entries.length} meal{entries.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="history-entries">
                  {entries.map((entry) => (
                    <EntryCard
                      key={`${entry.date}-${entry.meal}`}
                      row={entry}
                      onEdit={setEditIdx}
                      onDelete={handleDel}
                      onQuickEdit={handleQuickEdit}
                      expandedId={expandedId}
                      setExpandedId={setExpandedId}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {editEntry != null && (
        <EditModal
          entry={editEntry}
          idx={editEntry.id}
          onSave={handleSave}
          onDelete={(idx) => handleDel(data.find((e) => e.id === idx)!)}
          onClose={() => setEditIdx(null)}
        />
      )}
    </>
  );
}
