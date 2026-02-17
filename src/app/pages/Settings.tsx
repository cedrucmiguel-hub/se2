import { Outlet, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { cn } from '../components/ui/utils';

export function Settings() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path: string) => {
    return location.pathname.includes(path);
  };

  const menuItems = [
    { path: '/settings/profile', label: 'Your Profile', adminOnly: false },
    { path: '/settings/team', label: 'Team Management', adminOnly: true },
    { path: '/settings/data', label: 'Data Controls', adminOnly: true },
  ];

  const visibleMenuItems = menuItems.filter(
    item => !item.adminOnly || user?.role === 'admin'
  );

  return (
    <div className="flex h-full">
      {/* Settings Sidebar */}
      <aside className="w-64 bg-white border-r p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
        <nav className="space-y-2">
          {visibleMenuItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                "w-full text-left px-4 py-2 rounded-lg transition-colors",
                isActive(item.path)
                  ? "bg-amber-100 text-amber-900 font-medium"
                  : "text-gray-700 hover:bg-gray-100"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Settings Content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
