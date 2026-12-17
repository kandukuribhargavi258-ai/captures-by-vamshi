import React, { useCallback, useEffect, useState } from 'react';
import { Eye, EyeOff, Film, Pencil, Play, Plus, Star, Trash2, UploadCloud, X } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { studioApi } from '../../services/api';
import { FILM_CATEGORIES, type FilmCategory, type VideoFilm } from '../../types/studio';

export function AdminVideosTab({
  onNotify,
  onSyncPublic,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
  onSyncPublic: () => Promise<void>;
}) {
  const { openFilmModal } = useStudio();
  const [videos, setVideos] = useState<VideoFilm[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FilmCategory>('Wedding Films');
  const [duration, setDuration] = useState('03:30');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState<VideoFilm | null>(null);
  const [editVideoFile, setEditVideoFile] = useState<File | null>(null);
  const [editThumbFile, setEditThumbFile] = useState<File | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const loadVideos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await studioApi.getAdminVideos();
      setVideos(res.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Unable to load films.', true);
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('Please enter a film title.', true);
      return;
    }
    if (!videoFile && !videoUrl.trim()) {
      onNotify('Please upload a video file or provide a video URL.', true);
      return;
    }

    const fd = new FormData();
    fd.append('title', title.trim());
    fd.append('description', description.trim());
    fd.append('category', category);
    fd.append('duration', duration.trim() || '03:00');
    fd.append('isFeatured', String(isFeatured));
    fd.append('isPublished', String(isPublished));
    if (videoFile) fd.append('video', videoFile);
    if (videoUrl.trim()) fd.append('videoUrl', videoUrl.trim());
    if (thumbnailFile) fd.append('thumbnail', thumbnailFile);
    if (thumbnailUrl.trim()) fd.append('thumbnailUrl', thumbnailUrl.trim());

    try {
      setSubmitting(true);
      await studioApi.createAdminVideo(fd);
      onNotify('Film published successfully.');
      setTitle('');
      setDescription('');
      setVideoUrl('');
      setThumbnailUrl('');
      setVideoFile(null);
      setThumbnailFile(null);
      await loadVideos();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to create film.', true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const fd = new FormData();
    fd.append('title', editing.title);
    fd.append('description', editing.description);
    fd.append('category', editing.category);
    fd.append('duration', editing.duration);
    fd.append('videoUrl', editing.video_url);
    fd.append('thumbnailUrl', editing.thumbnail_url);
    fd.append('isFeatured', String(editing.is_featured));
    fd.append('isPublished', String(editing.is_published));
    if (editVideoFile) fd.append('video', editVideoFile);
    if (editThumbFile) fd.append('thumbnail', editThumbFile);

    try {
      setSavingEdit(true);
      await studioApi.updateAdminVideo(editing.id, fd);
      onNotify('Film updated.');
      setEditing(null);
      setEditVideoFile(null);
      setEditThumbFile(null);
      await loadVideos();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update film.', true);
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleFlag = async (film: VideoFilm, field: 'isFeatured' | 'isPublished', value: boolean) => {
    try {
      await studioApi.updateAdminVideo(film.id, { [field]: value });
      await loadVideos();
      await onSyncPublic();
      onNotify('Film visibility updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update.', true);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this film permanently?')) return;
    try {
      await studioApi.deleteAdminVideo(id);
      onNotify('Film deleted.');
      await loadVideos();
      await onSyncPublic();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete failed.', true);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Video &amp; Films Management</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Upload MP4/WebM/MOV films directly or embed YouTube/Vimeo links with custom thumbnails.
        </p>
      </div>

      <form onSubmit={handleCreate} className="luxury-card p-6 sm:p-8 space-y-5">
        <h3 className="font-serif text-2xl text-ivory-100 flex items-center gap-2">
          <Plus className="w-5 h-5 text-gold-400" /> Add New Film
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="luxury-label">Film Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Meera & Arjun — Udaipur Film"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as FilmCategory)}
              className="luxury-input"
            >
              {FILM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="luxury-label">Duration</label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="04:15"
              className="luxury-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="luxury-label">Upload Video File (MP4 / WebM / MOV, up to 150MB)</label>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Or External Video Link (YouTube / Vimeo / MP4 URL)</label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Upload Thumbnail Image</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Or Thumbnail Image URL</label>
            <input
              type="url"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="https://..."
              className="luxury-input"
            />
          </div>
        </div>

        <div>
          <label className="luxury-label">Film Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief story behind the film..."
            className="luxury-input"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>Featured Film</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Publish Immediately</span>
            </label>
          </div>
          <button type="submit" disabled={submitting} className="btn-luxury-gold">
            <UploadCloud className="w-4 h-4" />
            <span>{submitting ? 'Uploading Film...' : 'Save & Publish Film'}</span>
          </button>
        </div>
      </form>

      {loading ? (
        <div className="h-48 rounded-2xl bg-charcoal-900 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {videos.map((film) => (
            <div
              key={film.id}
              className={`luxury-card overflow-hidden flex flex-col ${
                !film.is_published ? 'opacity-65 border-amber-500/30' : ''
              }`}
            >
              <div className="relative aspect-video bg-black">
                <img src={film.thumbnail_url} alt={film.title} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => openFilmModal(film)}
                  className="absolute inset-0 bg-obsidian/40 hover:bg-obsidian/20 flex items-center justify-center transition-colors"
                >
                  <span className="h-12 w-12 rounded-full bg-gold-500 text-obsidian flex items-center justify-center">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </button>
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-obsidian/80 text-[10px] text-champagne-200">
                  {film.category}
                </span>
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-obsidian/80 text-[10px] text-ivory-200">
                  {film.duration}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="font-serif text-xl text-ivory-100 flex items-center gap-2">
                    <Film className="w-4 h-4 text-gold-400 shrink-0" />
                    <span>{film.title}</span>
                  </h4>
                  <p className="text-xs text-ivory-400 mt-1 line-clamp-2">{film.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-ivory-100/10">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleFlag(film, 'isFeatured', !film.is_featured)}
                      className={`p-2 rounded-lg border ${
                        film.is_featured
                          ? 'border-gold-400 text-gold-300 bg-gold-500/15'
                          : 'border-ivory-100/15 text-ivory-400'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlag(film, 'isPublished', !film.is_published)}
                      className="p-2 rounded-lg border border-ivory-100/15 text-ivory-300"
                    >
                      {film.is_published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditing(film)}
                      className="px-3 py-1.5 rounded-lg border border-ivory-100/15 text-xs text-ivory-200 inline-flex items-center gap-1"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(film.id)}
                      className="p-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-950/50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-obsidian/85 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-xl luxury-card p-6 sm:p-8 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-ivory-100">Edit / Replace Film</h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="w-5 h-5 text-ivory-400" />
              </button>
            </div>

            <div>
              <label className="luxury-label">Film Title</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="luxury-label">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value as FilmCategory })}
                  className="luxury-input"
                >
                  {FILM_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="luxury-label">Duration</label>
                <input
                  type="text"
                  value={editing.duration}
                  onChange={(e) => setEditing({ ...editing, duration: e.target.value })}
                  className="luxury-input"
                />
              </div>
            </div>

            <div>
              <label className="luxury-label">Description</label>
              <textarea
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Replace Video File (Optional)</label>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={(e) => setEditVideoFile(e.target.files?.[0] || null)}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Or Video URL</label>
              <input
                type="text"
                value={editing.video_url}
                onChange={(e) => setEditing({ ...editing, video_url: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Replace Thumbnail File (Optional)</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(e) => setEditThumbFile(e.target.files?.[0] || null)}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="luxury-label">Or Thumbnail URL</label>
              <input
                type="text"
                value={editing.thumbnail_url}
                onChange={(e) => setEditing({ ...editing, thumbnail_url: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-luxury-outline">
                Cancel
              </button>
              <button type="submit" disabled={savingEdit} className="btn-luxury-gold">
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
