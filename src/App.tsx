import { useState } from 'react';
import type { JSX } from 'react';
import './styles/globals.css';

import { useFoodData, useToast, useMealContext } from './hooks';
import { AppContext, ToastContext, MealContext, useAuth } from './context/contexts';
import { GlobalStyles, Datalists, Toast } from './components/primitives';
import { Header } from './components/layout';
import { LogView, HistoryView, InsightsView, DataView } from './components/views';

type ViewKey = 'log' | 'history' | 'insights' | 'data';

const views: Record<ViewKey, JSX.Element> = {
  log: <LogView />,
  history: <HistoryView />,
  insights: <InsightsView />,
  data: <DataView />,
};

export default function BiteBook() {
  const auth = useAuth();
  const foodData = useFoodData();
  const { toast, show } = useToast();
  const mealContext = useMealContext();
  const [active, setActive] = useState<ViewKey>('log');

  if (auth?.loading === true) {
    return <div>Loading…</div>;
  }

  if (auth?.user == null) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <h1>Welcome to BiteBook</h1>
        <p>Please log in with Google to access your meal data.</p>
        <button
          onClick={() => void auth?.login()}
          style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
        >
          Login with Google
        </button>
        {auth?.authError != null && (
          <div style={{ marginTop: 18, color: '#d33', maxWidth: 520, margin: '18px auto 0' }}>
            <strong>Authentication issue:</strong> {auth.authError}
          </div>
        )}
      </div>
    );
  }

  return (
    <AppContext.Provider value={foodData}>
      <ToastContext.Provider value={{ show }}>
        <MealContext.Provider value={mealContext}>
          <GlobalStyles />
          <Datalists
            dishes={foodData.suggestions.dishes}
            persons={foodData.suggestions.persons}
          />

          <Header
            streak={foodData.streak}
            total={foodData.data.length}
            active={active}
            onSwitch={(tab) => setActive(tab as ViewKey)}
          />

          <main style={{ maxWidth: 960, margin: '0 auto', padding: '12px 8px 48px' }}>
            <div key={active} style={{ animation: 'fadeUp .25s ease both' }}>
              {views[active]}
            </div>
          </main>

          <Toast toast={toast} />
        </MealContext.Provider>
      </ToastContext.Provider>
    </AppContext.Provider>
  );
}
