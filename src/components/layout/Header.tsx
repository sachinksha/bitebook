import type { ThemeValue } from '../../types';
import { useAuth } from '../../context/contexts';
import { useTheme } from '../../context/ThemeProvider';
import './Header.css';

interface Tab {
  id: string;
  icon: string;
  label: string;
}

interface HeaderProps {
  streak: number;
  total: number;
  active: string;
  onSwitch: (tab: string) => void;
}

const TABS: Tab[] = [
  { id: 'log', icon: '📝', label: 'Log' },
  { id: 'history', icon: '📋', label: 'History' },
  { id: 'insights', icon: '📊', label: 'Insights' },
  { id: 'data', icon: '📁', label: 'Data' },
];

const THEME_ICONS: Record<ThemeValue, string> = {
  system: '⚙️',
  light: '☀️',
  dark: '🌙',
};

const THEME_ORDER: ThemeValue[] = ['system', 'light', 'dark'];

export function Header({ streak: _streak, total, active, onSwitch }: HeaderProps) {
  const auth = useAuth();
  const { theme, setTheme } = useTheme();

  const nextTheme = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length]!;

  return (
    <div className="header">
      <div className="header-content">
        <div className="header-top">
          <div className="header-logo">🥗</div>
          <div className="header-title-section">
            <div className="header-title">BiteBook</div>
            <div className="header-subtitle">Your daily food log</div>
          </div>

          <div className="header-stats">
            {total > 0 && <span className="header-stat">{total} logged</span>}
          </div>

          <button
            className="header-theme-btn"
            onClick={() => setTheme(nextTheme)}
            title={`Switch to ${nextTheme} theme`}
          >
            {THEME_ICONS[theme]}
          </button>

          <div className="header-auth">
            {auth?.user != null ? (
              <div className="user-info">
                <span>Welcome, {auth.user.displayName}</span>
                <button onClick={() => void auth.logout()} className="auth-button">
                  Logout
                </button>
              </div>
            ) : (
              <button onClick={() => void auth?.login()} className="auth-button">
                Login with Google
              </button>
            )}
          </div>
        </div>

        <div className="header-tabs">
          {TABS.map((tab) => {
            const on = tab.id === active;
            return (
              <button
                key={tab.id}
                onClick={() => onSwitch(tab.id)}
                className={`header-tab ${on ? 'header-tab-active' : ''}`}
              >
                <span style={{ marginRight: 5 }}>{tab.icon}</span>
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
