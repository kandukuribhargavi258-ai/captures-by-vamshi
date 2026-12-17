import { useCallback, useEffect, useState } from 'react';
import { Check, Mail, MailOpen, Trash2 } from 'lucide-react';
import { studioApi } from '../../services/api';
import type { ContactMessage } from '../../types/studio';

export function AdminMessagesTab({
  onNotify,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await studioApi.getAdminMessages();
      setMessages(res.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load messages.', true);
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleToggleRead = async (msg: ContactMessage) => {
    try {
      await studioApi.toggleMessageRead(msg.id, !msg.is_read);
      onNotify(msg.is_read ? 'Marked as unread.' : 'Marked as read.');
      await loadMessages();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update message.', true);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    try {
      await studioApi.deleteAdminMessage(id);
      onNotify('Message deleted.');
      await loadMessages();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to delete message.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Contact Messages</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Customer enquiries submitted via the Contact page.
        </p>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-charcoal-900 animate-pulse" />
      ) : messages.length === 0 ? (
        <div className="luxury-card p-12 text-center text-ivory-400">Your studio inbox is empty.</div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`luxury-card p-6 space-y-3 ${
                !m.is_read ? 'border-gold-400/45 bg-charcoal-900' : 'opacity-85'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    {m.is_read ? (
                      <MailOpen className="w-4 h-4 text-ivory-400" />
                    ) : (
                      <Mail className="w-4 h-4 text-gold-400" />
                    )}
                    <h3 className="font-serif text-2xl text-ivory-100">{m.name}</h3>
                    {!m.is_read && (
                      <span className="px-2 py-0.5 rounded-full bg-gold-500 text-obsidian text-[10px] font-semibold uppercase tracking-widest">
                        New
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ivory-300">
                    <a href={`mailto:${m.email}`} className="hover:text-gold-300">
                      {m.email}
                    </a>
                    {m.phone ? ` • ${m.phone}` : ''} • {m.subject}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRead(m)}
                    className="px-3 py-1.5 rounded-xl border border-ivory-100/15 text-xs text-ivory-200 hover:border-gold-400 inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {m.is_read ? 'Mark Unread' : 'Mark as Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="p-2 rounded-xl border border-red-500/30 text-red-300 hover:bg-red-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-ivory-200/90 leading-relaxed bg-charcoal-950/70 rounded-xl p-4">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
