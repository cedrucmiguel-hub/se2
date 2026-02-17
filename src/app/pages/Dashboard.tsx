import { useEffect, useState } from 'react';
import { Calendar } from '../components/ui/calendar';
import { ArrowDownToLine, ArrowUpToLine, Boxes, Package2 } from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { projectId } from '/utils/supabase/info';

interface DashboardMetrics {
  totalProducts: number;
  totalItems: number;
  totalStockIn: number;
  totalStockOut: number;
}

export function Dashboard() {
  const { accessToken } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [calendarMonth, setCalendarMonth] = useState<Date>(new Date());
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalProducts: 343,
    totalItems: 780,
    totalStockIn: 50,
    totalStockOut: 78,
  });
  const [loading, setLoading] = useState(true);

  const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-e179288f`;

  useEffect(() => {
    fetchMetrics();
  }, [selectedDate, accessToken]);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      
      const response = await fetch(
        `${API_BASE}/dashboard/metrics?date=${dateStr}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMetrics(data);
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Store selected date in localStorage so it can be used by Inventory page
  useEffect(() => {
    localStorage.setItem('selectedDate', format(selectedDate, 'yyyy-MM-dd'));
  }, [selectedDate]);

  return (
    <div>
      <h1 className="mb-8 text-4xl font-bold text-[#111] md:text-5xl">Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Metrics */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Total Products */}
          <MetricCard
            icon={<Boxes className="h-6 w-6" />}
            label="TOTAL NO. OF PRODUCTS"
            value={loading ? '...' : `${metrics.totalProducts}`}
            accent="text-[#9e3d38]"
          />
          <MetricCard
            icon={<Package2 className="h-6 w-6" />}
            label="TOTAL NO. OF ITEMS"
            value={loading ? '...' : `${metrics.totalItems}`}
            note="as of today"
            accent="text-[#9e3d38]"
          />
          <MetricCard
            icon={<ArrowDownToLine className="h-6 w-6" />}
            label="TOTAL NO. OF STOCK IN"
            value={loading ? '...' : `${metrics.totalStockIn}`}
            note="as of today"
            accent="text-[#9e3d38]"
          />
          <MetricCard
            icon={<ArrowUpToLine className="h-6 w-6" />}
            label="TOTAL NO. OF STOCK OUT"
            value={loading ? '...' : `${metrics.totalStockOut}`}
            note="as of today"
            accent="text-[#9e3d38]"
          />
        </div>

        {/* Right column - Calendar */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-[#d3d3d3] bg-[#f4f4f4] p-6">
            <div className="mb-2 text-3xl font-bold tracking-wide text-[#9e3d38] md:text-4xl">
              {format(calendarMonth, 'MMMM yyyy').toUpperCase()}
            </div>
            <Calendar
              mode="single"
              month={calendarMonth}
              onMonthChange={setCalendarMonth}
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              captionLayout="dropdown-buttons"
              fromYear={1990}
              toYear={2100}
              showOutsideDays={false}
              className="w-full rounded-md border-0 p-0"
              classNames={{
                months: 'w-full',
                month: 'w-full',
                caption:
                  'mb-2 mt-1 flex items-center justify-end gap-2 text-[#9e3d38]',
                caption_label: 'hidden',
                dropdowns: 'flex items-center gap-2',
                dropdown:
                  'h-8 rounded-md border border-[#d2d2d2] bg-white px-2 text-sm text-[#6b6b6b]',
                nav: 'flex items-center gap-1',
                nav_button:
                  'h-8 w-8 rounded-md border border-[#d2d2d2] bg-white p-0 text-[#9e3d38] opacity-100 hover:bg-[#f0ecec]',
                table: 'w-full border-collapse',
                head_row: 'mt-2 flex justify-between',
                head_cell:
                  'w-12 text-center text-sm font-normal uppercase text-[#6f6f6f] md:text-base',
                row: 'mt-2 flex justify-between',
                cell: 'w-12 text-center text-sm md:text-base',
                day: 'h-10 w-10 rounded-lg p-0 text-base font-normal text-[#6e6e6e] hover:bg-[#ede1e1]',
                day_selected:
                  'bg-[#9e3d38] text-white hover:bg-[#8f3732] focus:bg-[#8f3732]',
                day_today: 'bg-[#ece8e8] text-[#6e6e6e]',
              }}
            />
            <div className="mt-4 text-sm text-[#757575]">
              Selected: <span className="font-semibold text-[#464646]">{format(selectedDate, 'MMMM dd, yyyy')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  note,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-[#d3d3d3] bg-[#f4f4f4] p-5">
      <div className={`mb-4 flex items-center gap-3 ${accent ?? 'text-[#9e3d38]'}`}>
        {icon}
        <p className="text-xs font-semibold tracking-wide text-[#767676] md:text-sm">{label}</p>
      </div>
      <p className={`text-5xl font-semibold ${accent ?? 'text-[#9e3d38]'}`}>{value}</p>
      {note && <p className="mt-2 text-lg italic text-[#7c7c7c]">{note}</p>}
    </div>
  );
}
