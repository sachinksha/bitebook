import { useState, useCallback, useMemo } from 'react';
import type { DragEvent } from 'react';
import type { MealType, MealEntry, EntryType, MadeByType, OrderType } from '../../types';
import { THEME } from '../../styles/theme';
import { today, addDays, fmtShort, fmtLong } from '../../utils/dateUtils';
import { useApp, useToastCtx, useMealCtx } from '../../context/contexts';
import { Card, SectionHeading, Btn, Inp } from '../primitives/index';
import { MealCard, RecentMealsPanel } from '../features/index';
import './LogView.css';

const MEALS: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

interface DroppedData {
  dish: string;
  preparedBy: string;
  madeByType: MadeByType;
  orderType: OrderType;
  type: EntryType;
}

type MealCardSavePayload = Omit<MealEntry, 'id' | 'userId' | 'date'>;

export function LogView() {
  const { data, saveMeal, updateEntry } = useApp();
  const { show } = useToastCtx();
  const { context, resetContext } = useMealCtx();
  const [logDate, setLogDate] = useState<string>(today());
  const [dragOverMeal, setDragOverMeal] = useState<string | null>(null);

  const existing = useMemo(() => {
    const m: Record<string, MealEntry> = {};
    data.filter((r) => r.date === logDate).forEach((r) => (m[r.meal] = r));
    return m;
  }, [data, logDate]);

  const handleSave = useCallback(
    (entry: MealCardSavePayload): void => {
      const existingMeal = existing[entry.meal];
      if (existingMeal != null) {
        void updateEntry(existingMeal.id, { ...entry, date: logDate });
        show(`${entry.meal} updated for ${fmtShort(logDate)}`);
      } else {
        void saveMeal({ ...entry, date: logDate });
        show(`${entry.meal} saved for ${fmtShort(logDate)}`);
      }
    },
    [logDate, saveMeal, updateEntry, show, existing],
  );

  const handleDragOver = (e: DragEvent<HTMLDivElement>, meal: string): void => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverMeal(meal);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, meal: MealType): void => {
    e.preventDefault();
    setDragOverMeal(null);
    try {
      const dropped = JSON.parse(e.dataTransfer.getData('application/json')) as DroppedData;
      if (dropped.dish) {
        const entryType = dropped.type ?? 'Ordered';
        handleSave({
          meal,
          type: entryType,
          dish: dropped.dish,
          preparedBy: dropped.preparedBy ?? '',
          madeByType: dropped.madeByType ?? (entryType === 'Ordered' ? 'restaurant' : 'person'),
          orderType: dropped.orderType ?? 'dine-in',
        });
      }
    } catch (err: unknown) {
      console.error('Drop error:', err);
    }
  };

  return (
    <Card>
      <SectionHeading
        icon="📝"
        iconBg={THEME.color.sagePale}
        aside={
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Btn
              size="sm"
              variant="ghost"
              onClick={() => setLogDate((d) => addDays(d, -1))}
            >
              ←
            </Btn>
            <Inp
              type="date"
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              style={{
                width: 145,
                padding: '8px 12px',
                border: `1.5px solid ${THEME.color.border}`,
                borderRadius: '12px',
                fontSize: '16px',
              }}
            />
            <Btn
              size="sm"
              variant="ghost"
              onClick={() => setLogDate((d) => addDays(d, 1))}
            >
              →
            </Btn>
          </div>
        }
      >
        Log Meals
      </SectionHeading>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 18,
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 16, color: THEME.color.inkMuted }}>
          {logDate === today() ? '📅 Today' : `📅 ${fmtLong(logDate)}`}
        </span>
        {logDate !== today() && (
          <Btn
            size="sm"
            variant="default"
            onClick={() => setLogDate(today())}
            style={{ fontSize: 16 }}
          >
            ↩ Today
          </Btn>
        )}
      </div>

      {context.mealType != null && (
        <div className="log-view-context-banner">
          <span className="log-view-context-label">Context Active:</span>
          <span className="log-view-context-value">
            {context.mealType}
            {context.madeByType === 'restaurant' ? ' 🏪' : ' 🧑'}
            {context.orderType === 'delivery' ? ' 📦' : ' 🍽'}
          </span>
          <Btn size="sm" variant="ghost" onClick={resetContext}>
            Clear
          </Btn>
        </div>
      )}

      <RecentMealsPanel meals={data} />

      <div className="log-view-meal-cards">
        {MEALS.map((meal) => (
          <div
            key={meal}
            className={`log-view-drop-zone ${dragOverMeal === meal ? 'drag-over' : ''}`}
            onDragOver={(e) => handleDragOver(e, meal)}
            onDragLeave={() => setDragOverMeal(null)}
            onDrop={(e) => handleDrop(e, meal)}
          >
            <MealCard meal={meal} existing={existing[meal]} onSave={handleSave} />
          </div>
        ))}
      </div>
    </Card>
  );
}
