
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Overview');

  function renderPage() {
    switch (activePage) {
      case 'Overview':
        return <Dashboard />;

      case 'Students':
        return <Students />;

      default:
        return (
          <div className="page-header">
            <div>
              <h1>{activePage}</h1>
              <p>This page is currently under development.</p>
            </div>
          </div>
        );
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
