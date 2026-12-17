import { CalendarCheck, CheckCircle2, Film, Image as ImageIcon, Layers, Mail, Sparkles } from 'lucide-react';
import type { AdminOverview } from '../../types/studio';

export function AdminOverviewTab({
  overview,
  onNavigateTab,
}: {
  overview: AdminOverview | null;
  onNavigateTab: (tab: string) => void;
}) {
  if (!overview) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-charcoal-900 animate-pulse border border-ivory-100/10" />
        ))}
      </div>
    );
  }

  const cards = [
    { label: 'Total Bookings', value: overview.stats.totalBookings, icon: CalendarCheck, tab: 'bookings' },
    { label: 'New Enquiries', value: overview.stats.newEnquiries, icon: Sparkles, tab: 'bookings' },
    { label: 'Confirmed Bookings', value: overview.stats.confirmedBookings, icon: CheckCircle2, tab: 'bookings' },
    { label: 'Completed Bookings', value: overview.stats.completedBookings, icon: CheckCircle2, tab: 'bookings' },
    { label: 'Portfolio Images', value: overview.stats.totalPortfolioImages, icon: ImageIcon, tab: 'gallery' },
    { label: 'Cinematic Videos', value: overview.stats.totalVideos, icon: Film, tab: 'videos' },
    { label: 'Active Services', value: overview.stats.activeServices, icon: Layers, tab: 'services' },
    { label: 'Unread Messages', value: overview.stats.unreadMessages, icon: Mail, tab: 'messages' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Studio Overview</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Live snapshot of bookings, client messages, portfolio archive, and active offerings.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigateTab(card.tab)}
            className="luxury-card p-6 text-left hover:border-gold-400/50 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest text-ivory-400">{card.label}</span>
              <card.icon className="w-5 h-5 text-gold-400 group-hover:scale-110 transition-transform" />
            </div>
            <p className="font-serif text-4xl text-ivory-100 mt-3">{card.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="luxury-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-2xl text-ivory-100">Recent Bookings</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('bookings')}
              className="text-xs uppercase tracking-widest text-gold-300 hover:underline"
            >
              Manage All
            </button>
          </div>
          {overview.recentBookings.length === 0 ? (
            <p className="text-sm text-ivory-400">No bookings yet.</p>
          ) : (
            <div className="divide-y divide-ivory-100/10">
              {overview.recentBookings.map((bk) => (
                <div key={bk.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ivory-100">{bk.customer_name}</p>
                    <p className="text-xs text-ivory-400">
                      {bk.booking_code} • {bk.service_title} • {bk.event_date}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/35 text-[11px] text-gold-300">
                    {bk.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="luxury-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-2xl text-ivory-100">Latest Contact Enquiries</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('messages')}
              className="text-xs uppercase tracking-widest text-gold-300 hover:underline"
            >
              Open Inbox
            </button>
          </div>
          {overview.recentMessages.length === 0 ? (
            <p className="text-sm text-ivory-400">No messages yet.</p>
          ) : (
            <div className="divide-y divide-ivory-100/10">
              {overview.recentMessages.map((msg) => (
                <div key={msg.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-ivory-100">{msg.name}</p>
                    <span
                      className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${
                        msg.is_read
                          ? 'bg-charcoal-800 text-ivory-400'
                          : 'bg-gold-500/20 text-gold-300 border border-gold-400/40'
                      }`}
                    >
                      {msg.is_read ? 'Read' : 'Unread'}
                    </span>
                  </div>
                  <p className="text-xs text-ivory-400 line-clamp-2">{msg.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
