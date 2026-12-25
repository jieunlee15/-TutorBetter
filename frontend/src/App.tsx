
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Overview');

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        {activePage === 'Overview' ? (
          <Dashboard />
        ) : (
          <div className="page-header">
            <div>
              <h1>{activePage}</h1>
              <p>This page is currently under development.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
