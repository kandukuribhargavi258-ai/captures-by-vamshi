import React, { useState } from 'react';
import { KeyRound, LogOut, Save, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { studioApi } from '../../services/api';

export function AdminSettingsTab({
  onNotify,
  onLogout,
}: {
  onNotify: (msg: string, isError?: boolean) => void;
  onLogout: () => Promise<void>;
}) {
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || 'Vamshi Teja');
  const [email, setEmail] = useState(user?.email || 'kommuvamshi4@gmail.com');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const res = await studioApi.updateProfile({ fullName, email, bio, avatarUrl });
      setUser(res.user);
      onNotify('Admin profile updated.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update profile.', true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      onNotify('New password must be at least 8 characters.', true);
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify('New password and confirmation do not match.', true);
      return;
    }
    try {
      setSavingPassword(true);
      await studioApi.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onNotify('Password changed securely.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Password change failed.', true);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="font-serif text-3xl text-ivory-100">Admin Profile &amp; Security</h2>
        <p className="text-sm text-ivory-400 mt-1">
          Manage your administrator account, login email, and password.
        </p>
      </div>

      <form onSubmit={handleSaveProfile} className="luxury-card p-6 sm:p-8 space-y-5">
        <h3 className="font-serif text-2xl text-gold-300 flex items-center gap-2">
          <UserCheck className="w-5 h-5" /> Administrator Profile
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="luxury-label">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Admin Login Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="luxury-input"
            />
          </div>
        </div>

        <div>
          <label className="luxury-label">Profile Bio</label>
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="luxury-input"
          />
        </div>

        <div>
          <label className="luxury-label">Avatar URL (Optional)</label>
          <input
            type="text"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="luxury-input"
          />
        </div>

        <button type="submit" disabled={savingProfile} className="btn-luxury-gold">
          <Save className="w-4 h-4" />
          <span>{savingProfile ? 'Saving...' : 'Save Admin Profile'}</span>
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="luxury-card p-6 sm:p-8 space-y-5">
        <h3 className="font-serif text-2xl text-gold-300 flex items-center gap-2">
          <KeyRound className="w-5 h-5" /> Change Password
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="luxury-label">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">New Password (Min 8 chars)</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="luxury-label">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="luxury-input"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button type="submit" disabled={savingPassword} className="btn-luxury-outline">
            <KeyRound className="w-4 h-4" />
            <span>{savingPassword ? 'Updating Password...' : 'Update Password'}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="px-5 py-2.5 rounded-full border border-red-500/40 text-xs uppercase tracking-widest text-red-300 hover:bg-red-950/40 inline-flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </form>
    </div>
  );
}
