import { useState, useEffect } from 'react';
import type { MealType, EntryType, MadeByType, OrderType, MealEntry } from '../../types';
import { THEME } from '../../styles/theme';
import { useApp, useMealCtx } from '../../context/contexts';
import { Field, Inp, Sel, Btn, TypePills, FieldLabel } from '../primitives/index';
import './MealCard.css';

type MealCardSavePayload = Omit<MealEntry, 'id' | 'userId' | 'date'>;

interface MealCardProps {
  meal: MealType;
  existing: MealEntry | undefined;
  onSave: (entry: MealCardSavePayload) => void;
}

const MEAL_ICONS: Record<MealType, string> = {
  Breakfast: '🌅',
  Lunch: '☀️',
  Dinner: '🌙',
};

export function MealCard({ meal, existing, onSave }: MealCardProps) {
  const mc = THEME.meal[meal];
  const icon = MEAL_ICONS[meal];
  const { suggestions } = useApp();
  const { context, setContext } = useMealCtx();

  const [type, setType] = useState<EntryType>(existing?.type ?? 'Home');
  const [dish, setDish] = useState<string>(existing?.dish ?? '');
  const [person, setPerson] = useState<string>(existing?.preparedBy ?? '');
  const [madeByType, setMadeByType] = useState<MadeByType>(existing?.madeByType ?? 'person');
  const [orderType, setOrderType] = useState<OrderType>(existing?.orderType ?? 'dine-in');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setType(existing?.type ?? 'Home');
    setDish(existing?.dish ?? '');
    setPerson(existing?.preparedBy ?? '');
    setMadeByType(existing?.madeByType ?? 'person');
    setOrderType(existing?.orderType ?? 'dine-in');
    setSaved(false);
  }, [existing?.date, existing?.meal, meal]);

  useEffect(() => {
    if (type === 'Home') {
      setMadeByType('person');
    } else if (type === 'Ordered') {
      setMadeByType('restaurant');
    }
  }, [type]);

  useEffect(() => {
    if (existing == null && context.mealType === meal) {
      setMadeByType(context.madeByType);
      setOrderType(context.orderType);
    }
  }, [context, existing, meal]);

  const handleSave = (): void => {
    const entry: MealCardSavePayload = {
      meal,
      type,
      dish: type === 'Skipped' ? '' : dish,
      preparedBy: type === 'Skipped' ? '' : person,
      madeByType,
      orderType: type === 'Ordered' ? orderType : 'dine-in',
    };
    onSave(entry);
    setContext({ mealType: meal, madeByType, orderType });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div
      className="meal-card"
      style={{
        borderColor: saved ? `${mc.color}55` : THEME.color.border,
        boxShadow: saved ? `0 0 0 3px ${mc.color}18` : THEME.shadow.sm,
      }}
    >
      <div className="meal-card-accent" style={{ background: mc.bar }} />

      <div className="meal-card-header">
        <span className="meal-card-icon">{icon}</span>
        <span className="meal-card-title">{meal}</span>
        {saved ? (
          <span className="meal-card-saved">✓ Saved</span>
        ) : existing != null ? (
          <span className="meal-card-logged">Logged ·</span>
        ) : null}
      </div>

      <TypePills value={type} onChange={setType} />

      {type !== 'Skipped' && (
        <>
          <div className="meal-card-fields">
            <div>
              <FieldLabel>Dish</FieldLabel>
              <Inp
                list="bb-dishes"
                placeholder={suggestions.topDish || 'e.g. Poha'}
                value={dish}
                onChange={(e) => setDish(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>By</FieldLabel>
              <Inp
                list="bb-persons"
                placeholder={suggestions.topPerson || 'Name'}
                value={person}
                onChange={(e) => setPerson(e.target.value)}
              />
            </div>
          </div>

          {type === 'Ordered' && (
            <div className="meal-card-fields">
              <div>
                <FieldLabel>Made by</FieldLabel>
                <Sel
                  value={madeByType}
                  onChange={(e) => setMadeByType(e.target.value as MadeByType)}
                >
                  <option value="person">🧑 Person</option>
                  <option value="restaurant">🏪 Restaurant</option>
                </Sel>
              </div>
              <div>
                <FieldLabel>Order Type</FieldLabel>
                <Sel
                  value={orderType}
                  onChange={(e) => setOrderType(e.target.value as OrderType)}
                >
                  <option value="dine-in">🍽 Dine-in</option>
                  <option value="delivery">📦 Delivery</option>
                </Sel>
              </div>
            </div>
          )}
        </>
      )}

      <Btn
        full
        onClick={handleSave}
        style={{
          background: mc.color,
          borderColor: mc.color,
          color: '#fff',
          marginTop: 2,
        }}
      >
        Save {meal}
      </Btn>
    </div>
  );
}
