
import {
  Users,
  TrendingUp,
  CalendarDays,
} from 'lucide-react';
import StatCard from '../components/StatCard';

export default function Dashboard() {
  return (
    <div className="dashboard">
      <header className="page-header">
        <div>
          <h1>Good morning, Jieun.</h1>
          <p>Let's see how your students are doing.</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard
          title="Active students"
          value="12"
          description="+2 this month"
          icon={Users}
        />

        <StatCard
          title="Average mastery"
          value="84%"
          description="+6% this month"
          icon={TrendingUp}
        />

        <StatCard
          title="Weekly sessions"
          value="8"
          description="3 upcoming"
          icon={CalendarDays}
        />
      </section>

      <section className="dashboard-grid">
        <div className="panel">
          <h3>Learning progress</h3>
          <p>Student performance analytics will appear here.</p>
        </div>

        <div className="panel">
          <h3>Upcoming sessions</h3>
          <p>Your scheduled tutoring sessions will appear here.</p>
        </div>
      </section>
    </div>
  );
}
