import { useEffect, useMemo, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Bell, BellRing, ChartColumn, LayoutGrid, LogOut, Settings, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '../components/ui/utils';
import { SetupGuide } from '../components/SetupGuide';
import { format } from 'date-fns';
import tarzonaLogo from '../../assets/tarzona-logo.jpg';

export function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, loading } = useAuth();
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  const dateText = useMemo(() => format(currentTime, 'EEE MMM dd'), [currentTime]);
  const timeText = useMemo(() => format(currentTime, 'hh:mm a'), [currentTime]);

  return (
    <div className="flex h-screen bg-[#ececec] text-[#5f5f5f]">
      <aside className="flex w-[74px] flex-col border-r border-[#dfdfdf] bg-[#f2f2f2]">
        <div className="flex h-[72px] items-center justify-center border-b border-[#e4e4e4]">
          <img src={tarzonaLogo} alt="Tarzona" className="h-10 w-10 object-contain" />
        </div>

        <nav className="flex flex-1 flex-col items-center gap-4 pt-8">
          <button
            onClick={() => navigate('/dashboard')}
            className={cn(
              'w-full border-r-2 py-3 transition-all duration-200',
              isActive('/dashboard')
                ? 'border-[#b23b3b] bg-[#ece0e0] text-[#a33636]'
                : 'border-transparent text-[#7f7f7f] hover:bg-[#ebebeb] hover:text-[#a33636]'
            )}
            title="Dashboard"
          >
            <LayoutGrid className="mx-auto h-6 w-6" />
          </button>

          <button
            onClick={() => navigate('/inventory')}
            className={cn(
              'w-full border-r-2 py-3 transition-all duration-200',
              isActive('/inventory')
                ? 'border-[#b23b3b] bg-[#ece0e0] text-[#a33636]'
                : 'border-transparent text-[#7f7f7f] hover:bg-[#ebebeb] hover:text-[#a33636]'
            )}
            title="Inventory"
          >
            <Trash2 className="mx-auto h-6 w-6" />
          </button>

          <button
            onClick={() => navigate('/settings')}
            className={cn(
              'w-full border-r-2 py-3 transition-all duration-200',
              isActive('/settings')
                ? 'border-[#b23b3b] bg-[#ece0e0] text-[#a33636]'
                : 'border-transparent text-[#7f7f7f] hover:bg-[#ebebeb] hover:text-[#a33636]'
            )}
            title="Settings"
          >
            <Settings className="mx-auto h-6 w-6" />
          </button>

          <button
            className="w-full border-r-2 border-transparent py-3 text-[#7f7f7f] transition-all duration-200 hover:bg-[#ebebeb] hover:text-[#a33636]"
            title="Analytics"
            type="button"
          >
            <ChartColumn className="mx-auto h-6 w-6" />
          </button>
        </nav>

        <button
          onClick={handleLogout}
          className="mb-4 w-full py-3 text-[#7f7f7f] transition-all duration-200 hover:bg-[#ebebeb] hover:text-[#a33636]"
          title="Logout"
        >
          <LogOut className="mx-auto h-6 w-6" />
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[72px] items-center justify-between border-b border-[#dcdcdc] px-8">
          <div className="flex items-center gap-8 text-[27px] font-medium text-[#1d1d1d]">
            <span>{dateText}</span>
            <span>{timeText}</span>
          </div>
          <div className="flex items-center gap-4 text-[#3b3b3b]">
            <Button
              type="button"
              variant="outline"
              className="h-9 border-[#cfcfcf] bg-white text-xs text-[#5f5f5f] hover:bg-[#f1f1f1]"
              onClick={handleLogout}
            >
              Back to Login
            </Button>
            <button
              type="button"
              className="rounded-full p-2 transition-colors hover:bg-[#e7e7e7]"
              title="Left notification"
            >
              <BellRing className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="relative rounded-full p-2 transition-colors hover:bg-[#e7e7e7]"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500" />
            </button>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-auto p-8">
          <Outlet />
        </main>
      </div>

      <SetupGuide />
    </div>
  );
}
