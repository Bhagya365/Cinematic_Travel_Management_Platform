'use client';

import { useAuth } from '@/hooks/useAuth';
import { extractApiError } from '@/lib/api';
import { adminService, travelService, userService } from '@/services/travel.service';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

export function AdminContentPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const { data: content } = useQuery({
    queryKey: ['website-content'],
    queryFn: () => travelService.getContent(),
  });

  const [heroEyebrow, setHeroEyebrow] = useState('Premium Cinematic Travel');
  const [heroSubtitle, setHeroSubtitle] = useState('');
  const [heroDesc, setHeroDesc] = useState('');
  const [heroStatsJson, setHeroStatsJson] = useState('[]');

  const [aboutSubheading, setAboutSubheading] = useState('');
  const [aboutDesc, setAboutDesc] = useState('');
  const [aboutBadge, setAboutBadge] = useState('15+');

  const [servicesJson, setServicesJson] = useState('[]');

  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactLocation, setContactLocation] = useState('');

  useEffect(() => {
    if (!content) return;
    if (content.hero) {
      setHeroEyebrow(content.hero.eyebrow || '');
      setHeroSubtitle(content.hero.subtitle || '');
      setHeroDesc(content.hero.description || '');
    }
    if (content.hero_stats?.items) {
      setHeroStatsJson(JSON.stringify(content.hero_stats.items, null, 2));
    }
    if (content.about) {
      setAboutSubheading(content.about.subheading || '');
      setAboutDesc(content.about.description || '');
      setAboutBadge(content.about.badgeNumber || '15+');
    }
    if (content.services?.items) {
      setServicesJson(JSON.stringify(content.services.items, null, 2));
    }
    if (content.contact_info) {
      setContactEmail(content.contact_info.email || '');
      setContactPhone(content.contact_info.phone || '');
      setContactLocation(content.contact_info.location || '');
    }
  }, [content]);

  async function saveBlock(key: string, data: Record<string, unknown>, title: string) {
    try {
      await adminService.updateContent(key, data, title);
      queryClient.invalidateQueries({ queryKey: ['website-content'] });
      onFeedback({ type: 'success', text: `${title} updated successfully.` });
    } catch (err) {
      onFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="ct-glass">
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Hero Copy &amp; Statistics</h2>
        <div className="form-group">
          <label>Title</label>
          <input value={heroEyebrow} onChange={(e) => setHeroEyebrow(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Subtitle</label>
          <input value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Hero Description</label>
          <textarea value={heroDesc} onChange={(e) => setHeroDesc(e.target.value)} />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          style={{ marginBottom: '1.5rem' }}
          onClick={() =>
            saveBlock(
              'hero',
              { eyebrow: heroEyebrow, subtitle: heroSubtitle, description: heroDesc },
              'Hero Section',
            )
          }
        >
          Save Hero Section
        </button>

        <div className="form-group">
          <label>Hero Statistics JSON (count, suffix, label)</label>
          <textarea
            value={heroStatsJson}
            onChange={(e) => setHeroStatsJson(e.target.value)}
            style={{ minHeight: 160, fontSize: '0.84rem' }}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            try {
              const items = JSON.parse(heroStatsJson);
              saveBlock('hero_stats', { items }, 'Hero Statistics');
            } catch {
              onFeedback({ type: 'error', text: 'Invalid Hero Statistics JSON.' });
            }
          }}
        >
          Save Hero Statistics
        </button>
      </div>

      <div className="ct-glass">
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>About Us Content</h2>
        <div className="form-row">
          <div className="form-group">
            <label>About Subheading</label>
            <input value={aboutSubheading} onChange={(e) => setAboutSubheading(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Experience Badge</label>
            <input value={aboutBadge} onChange={(e) => setAboutBadge(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>About Description</label>
          <textarea value={aboutDesc} onChange={(e) => setAboutDesc(e.target.value)} />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            saveBlock(
              'about',
              {
                ...content?.about,
                subheading: aboutSubheading,
                description: aboutDesc,
                badgeNumber: aboutBadge,
              },
              'About Section',
            )
          }
        >
          Save About Section
        </button>
      </div>

      <div className="ct-glass">
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
          Services Management (Titles, Descriptions, Icons, Visibility)
        </h2>
        <div className="form-group">
          <label>Services JSON</label>
          <textarea
            value={servicesJson}
            onChange={(e) => setServicesJson(e.target.value)}
            style={{ minHeight: 220, fontSize: '0.84rem' }}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            try {
              const items = JSON.parse(servicesJson);
              saveBlock('services', { items }, 'Services Section');
            } catch {
              onFeedback({ type: 'error', text: 'Invalid Services JSON.' });
            }
          }}
        >
          Save Services
        </button>
      </div>

      <div className="ct-glass">
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Contact Information</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Email</label>
            <input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
          </div>
        </div>
        <div className="form-group">
          <label>Location</label>
          <input value={contactLocation} onChange={(e) => setContactLocation(e.target.value)} />
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            saveBlock(
              'contact_info',
              { email: contactEmail, phone: contactPhone, location: contactLocation },
              'Contact Information',
            )
          }
        >
          Save Contact Info
        </button>
      </div>
    </div>
  );
}

export function AdminProfilePanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  return (
    <div className="ct-grid-2">
      <form
        className="ct-glass"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await userService.updateProfile({ fullName, phone });
            await refreshUser();
            onFeedback({ type: 'success', text: 'Admin profile updated.' });
          } catch (err) {
            onFeedback({ type: 'error', text: extractApiError(err) });
          }
        }}
      >
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Admin Profile</h2>
        <div className="form-group">
          <label>Full Name</label>
          <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input value={user?.email || ''} disabled />
        </div>
        <div className="form-group">
          <label>Phone</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          Save Profile
        </button>
      </form>

      <form
        className="ct-glass"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            const res = await userService.changePassword({
              currentPassword,
              newPassword,
              confirmNewPassword,
            });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
            onFeedback({ type: 'success', text: res.message });
          } catch (err) {
            onFeedback({ type: 'error', text: extractApiError(err) });
          }
        }}
      >
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Security Settings</h2>
        <div className="form-group">
          <label>Current Password</label>
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>New Password</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Confirm New Password</label>
          <input type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          Update Password
        </button>
      </form>
    </div>
  );
}
