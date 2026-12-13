import { useState } from 'react';
import MainPage from './MainPage.jsx';
import SettingsPage from './SettingsPage.jsx';

export default function App() {
  const [page, setPage] = useState('main');
  return (
    <div className="app">
      <nav className="nav">
        <strong>Jira Test Plan Generator</strong>
        <div>
          <button className={page === 'main' ? 'tab active' : 'tab'} onClick={() => setPage('main')}>Main page</button>
          <button className={page === 'settings' ? 'tab active' : 'tab'} onClick={() => setPage('settings')}>Settings</button>
        </div>
      </nav>
      {/* Keep both mounted so input and results survive tab switches */}
      <div hidden={page !== 'main'}><MainPage /></div>
      <div hidden={page !== 'settings'}><SettingsPage /></div>
    </div>
  );
}
