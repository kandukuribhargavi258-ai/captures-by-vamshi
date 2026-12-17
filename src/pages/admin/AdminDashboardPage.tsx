import { useCallback, useEffect, useState } from 'react';
import {
  Aperture,
  CalendarCheck,
  ExternalLink,
  FileText,
  Film,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useStudio } from '../../context/StudioContext';
import { studioApi } from '../../services/api';
import type { AdminOverview } from '../../types/studio';
import { AdminBookingsTab } from './AdminBookingsTab';
import { AdminContentTab } from './AdminContentTab';
import { AdminGalleryTab } from './AdminGalleryTab';
import { AdminMessagesTab } from './AdminMessagesTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminServicesTab } from './AdminServicesTab';
import { AdminSettingsTab } from './AdminSettingsTab';
import { AdminVideosTab } from './AdminVideosTab';

type AdminTab =
  | 'overview'
  | 'gallery'
  | 'videos'
  | 'services'
  | 'bookings'
  | 'messages'
  | 'content'
  | 'settings';

const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'videos', label: 'Films & Videos', icon: Film },
  { id: 'services', label: 'Services & Prices', icon: Layers },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'messages', label: 'Messages', icon: Mail },
  { id: 'content', label: 'Website & About', icon: FileText },
  { id: 'settings', label: 'Profile & Security', icon: Settings },
];

export function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const { refreshStudioData } = useStudio();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  }, []);

  const loadOverview = useCallback(async () => {
    try {
      const data = await studioApi.getAdminOverview();
      setOverview(data);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to refresh overview.', true);
    }
  }, [notify]);

  useEffect(() => {
    document.title = 'Studio Admin Dashboard | CAPTURES BY VAMSHI';
    loadOverview();
  }, [loadOverview]);

  const syncAll = useCallback(async () => {
    await Promise.all([refreshStudioData(), loadOverview()]);
  }, [refreshStudioData, loadOverview]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-charcoal-950 text-ivory-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-72 shrink-0 flex-col justify-between bg-obsidian border-r border-ivory-100/10 p-6 sticky top-0 h-screen">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 rounded-full border border-gold-400/50 bg-charcoal-900 flex items-center justify-center text-gold-400">
              <Aperture className="w-4 h-4" />
            </span>
            <div>
              <p className="font-serif text-lg tracking-widest text-ivory-100">CAPTURES BY VAMSHI</p>
              <p className="text-[10px] uppercase tracking-widest text-gold-400">Studio Admin</p>
            </div>
          </div>

          <nav className="space-y-1.5" aria-label="Admin Navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all ${
                    active
                      ? 'bg-gold-500 text-obsidian font-semibold shadow-lg'
                      : 'text-ivory-300 hover:bg-charcoal-900 hover:text-ivory-100'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'messages' && overview && overview.stats.unreadMessages > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        active ? 'bg-obsidian text-gold-300' : 'bg-gold-500 text-obsidian'
                      }`}
                    >
                      {overview.stats.unreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-ivory-100/10">
          <div className="px-2">
            <p className="text-xs font-medium text-ivory-100">{user?.fullName || 'Vamshi Teja'}</p>
            <p className="text-[11px] text-ivory-400 truncate">{user?.email}</p>
          </div>
          <Link
            to="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-ivory-100/15 text-xs text-ivory-200 hover:border-gold-400"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-xs text-red-300 hover:bg-red-950/40"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 bg-obsidian/90 backdrop-blur-xl lg:hidden flex">
          <div className="w-72 bg-obsidian border-r border-ivory-100/15 p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="font-serif text-lg text-ivory-100">Studio Admin</span>
                <button type="button" onClick={() => setSidebarOpen(false)}>
                  <X className="w-5 h-5 text-ivory-300" />
                </button>
              </div>
              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm ${
                      activeTab === item.id
                        ? 'bg-gold-500 text-obsidian font-semibold'
                        : 'text-ivory-300 hover:bg-charcoal-900'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-xs text-red-300"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
          <div className="flex-1" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-obsidian/95 backdrop-blur-lg border-b border-ivory-100/10 px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg border border-ivory-100/15 text-ivory-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-serif text-lg tracking-wider text-ivory-100">CAPTURES BY VAMSHI</span>
          <Link to="/" className="text-xs text-gold-300">
            Site
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <AdminOverviewTab
              overview={overview}
              onNavigateTab={(tab) => setActiveTab(tab as AdminTab)}
            />
          )}
          {activeTab === 'gallery' && <AdminGalleryTab onNotify={notify} onSyncPublic={syncAll} />}
          {activeTab === 'videos' && <AdminVideosTab onNotify={notify} onSyncPublic={syncAll} />}
          {activeTab === 'services' && <AdminServicesTab onNotify={notify} onSyncPublic={syncAll} />}
          {activeTab === 'bookings' && <AdminBookingsTab onNotify={notify} />}
          {activeTab === 'messages' && <AdminMessagesTab onNotify={notify} />}
          {activeTab === 'content' && <AdminContentTab onNotify={notify} onSyncPublic={syncAll} />}
          {activeTab === 'settings' && <AdminSettingsTab onNotify={notify} onLogout={handleLogout} />}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-xl border shadow-2xl text-sm font-medium backdrop-blur-xl ${
            toast.isError
              ? 'bg-red-950/95 border-red-400/50 text-red-100'
              : 'bg-charcoal-900/95 border-gold-400/50 text-ivory-100'
          }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}
