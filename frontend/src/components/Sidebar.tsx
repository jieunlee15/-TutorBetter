
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  CalendarDays,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
  GraduationCap,
} from 'lucide-react';

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Students', icon: Users },
  { label: 'Assessments', icon: ClipboardList },
  { label: 'Sessions', icon: CalendarDays },
  { label: 'Analytics', icon: ChartNoAxesCombined },
  { label: 'Resources', icon: BookOpen },
  { label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <GraduationCap size={28} />
        <span>TutorBetter.</span>
      </div>

      <nav className="navigation">
        {navigation.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={`nav-item ${
              activePage === label ? 'active' : ''
            }`}
            onClick={() => onNavigate(label)}
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-profile">
        <div className="avatar">JL</div>
        <div>
          <strong>Jieun Lee</strong>
          <p>Tutor workspace</p>
        </div>
      </div>
    </aside>
  );
}
