
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import { useTutorData } from './hooks/useTutorData';
import './App.css';

function App() {
  const [activePage, setActivePage] = useState('Overview');
  const tutorData = useTutorData();

  function renderPage() {
    if (tutorData.loading) {
  return <p>Loading TutorBetter...</p>;
}

if (tutorData.error) {
  return (
    <div className="panel">
      <h3>Unable to connect to TutorBetter</h3>
      <p>{tutorData.error}</p>

      <button
        className="primary-button"
        onClick={() => window.location.reload()}
      >
        Try again
      </button>
    </div>
  );
}
    switch (activePage) {
      case 'Overview':
        return (
          <Dashboard
            students={tutorData.students}
            assessments={tutorData.assessments}
          />
        );

      case 'Students':
        return <Students {...tutorData} />;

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
