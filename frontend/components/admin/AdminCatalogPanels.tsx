'use client';

import { extractApiError, resolveMediaUrl } from '@/lib/api';
import { adminService } from '@/services/travel.service';
import type { Destination, TravelPackage } from '@/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

export function AdminDestinationsPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const { data: destinations = [], isLoading } = useQuery({
    queryKey: ['admin-destinations'],
    queryFn: () => adminService.getDestinations(),
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [description, setDescription] = useState('');
  const [locationInfo, setLocationInfo] = useState('');
  const [mainImage, setMainImage] = useState('/assets/images/destinations/sri-lanka.jpg');
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  function loadForEdit(d: Destination) {
    setEditingId(d.id);
    setName(d.name);
    setCountry(d.country);
    setDescription(d.description);
    setLocationInfo(d.locationInfo || '');
    setMainImage(d.mainImage);
    setIsActive(d.isActive);
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setCountry('');
    setDescription('');
    setLocationInfo('');
    setMainImage('/assets/images/destinations/sri-lanka.jpg');
    setIsActive(true);
  }

  async function handleFileUpload(file?: File) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await adminService.uploadDestinationImage(file);
      setMainImage(url);
      onFeedback({ type: 'success', text: 'Destination image uploaded.' });
    } catch (err) {
      onFeedback({ type: 'error', text: extractApiError(err) });
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingId) {
        await adminService.updateDestination(editingId, {
          name,
          country,
          description,
          locationInfo,
          mainImage,
          isActive,
        });
        onFeedback({ type: 'success', text: 'Destination updated.' });
      } else {
        await adminService.createDestination({
          name,
          country,
          description,
          locationInfo,
          mainImage,
          isActive,
        });
        onFeedback({ type: 'success', text: 'Destination created.' });
      }
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
      queryClient.invalidateQueries({ queryKey: ['destinations-public'] });
    } catch (err) {
      onFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <form className="ct-glass" onSubmit={handleSubmit}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
          {editingId ? 'Edit Destination' : 'Add New Destination'}
        </h2>
        <div className="form-row">
          <div className="form-group">
            <label>Destination Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Country</label>
            <input value={country} onChange={(e) => setCountry(e.target.value)} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Location Info</label>
            <input value={locationInfo} onChange={(e) => setLocationInfo(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Main Image URL or Upload</label>
            <input value={mainImage} onChange={(e) => setMainImage(e.target.value)} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Upload New Image (JPEG/PNG/WebP)</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            {uploading && <span style={{ fontSize: '0.78rem', color: 'var(--accent)' }}>Uploading…</span>}
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={String(isActive)} onChange={(e) => setIsActive(e.target.value === 'true')}>
              <option value="true">Active (Published)</option>
              <option value="false">Inactive (Hidden)</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <div style={{ display: 'flex', gap: '0.7rem' }}>
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Save Changes' : 'Create Destination'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div className="ct-glass">
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>All Destinations</h2>
        {isLoading ? (
          <p>Loading…</p>
        ) : (
          <div className="ct-table-wrap">
            <table className="ct-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Country</th>
                  <th>Packages</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {destinations.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <img
                        src={resolveMediaUrl(d.mainImage)}
                        alt={d.name}
                        style={{ width: 56, height: 40, objectFit: 'cover', borderRadius: 6 }}
                      />
                    </td>
                    <td style={{ color: 'var(--text-main)', fontWeight: 600 }}>{d.name}</td>
                    <td>{d.country}</td>
                    <td>{d._count?.packages ?? 0}</td>
                    <td>
                      <span className={`ct-badge ${d.isActive ? 'ct-badge-success' : 'ct-badge-danger'}`}>
                        {d.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => loadForEdit(d)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          await adminService.deleteDestination(d.id);
                          queryClient.invalidateQueries({ queryKey: ['admin-destinations'] });
                          onFeedback({ type: 'success', text: 'Destination updated/deleted.' });
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminPackagesPanel({
  onFeedback,
}: {
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}) {
  const queryClient = useQueryClient();
  const { data: destinations = [] } = useQuery({
    queryKey: ['admin-destinations'],
    queryFn: () => adminService.getDestinations(),
  });
  const { data: packages = [], isLoading } = useQuery({
    queryKey: ['admin-packages'],
    queryFn: () => adminService.getPackages(),
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [destinationId, setDestinationId] = useState('');
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [price, setPrice] = useState('1490');
  const [durationDays, setDurationDays] = useState('5');
  const [durationNights, setDurationNights] = useState('4');
  const [maxTravellers, setMaxTravellers] = useState('12');
  const [includedText, setIncludedText] = useState('Boutique stay\nPrivate transfers');
  const [excludedText, setExcludedText] = useState('International flights');
  const [imageUrl, setImageUrl] = useState('/assets/images/destinations/sri-lanka.jpg');
  const [isPublished, setIsPublished] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  const [availPkgId, setAvailPkgId] = useState('');
  const [availDate, setAvailDate] = useState('');
  const [availCap, setAvailCap] = useState('12');

  function loadForEdit(p: TravelPackage) {
    setEditingId(p.id);
    setDestinationId(p.destinationId);
    setTitle(p.title);
    setShortDescription(p.shortDescription);
    setFullDescription(p.fullDescription);
    setPrice(String(p.price));
    setDurationDays(String(p.durationDays));
    setDurationNights(String(p.durationNights));
    setMaxTravellers(String(p.maxTravellers));
    setIncludedText((p.includedServices || []).join('\n'));
    setExcludedText((p.excludedServices || []).join('\n'));
    setImageUrl(p.images?.[0]?.url || '/assets/images/destinations/sri-lanka.jpg');
    setIsPublished(p.isPublished);
    setIsFeatured(p.isFeatured);
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setShortDescription('');
    setFullDescription('');
    setPrice('1490');
    setDurationDays('5');
    setDurationNights('4');
    setMaxTravellers('12');
    setIsPublished(true);
    setIsFeatured(false);
  }

  async function handleImageUpload(file?: File) {
    if (!file) return;
    try {
      const url = await adminService.uploadPackageImage(file);
      setImageUrl(url);
      onFeedback({ type: 'success', text: 'Package image uploaded.' });
    } catch (err) {
      onFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const targetDestId = destinationId || destinations[0]?.id;
    if (!targetDestId) {
      onFeedback({ type: 'error', text: 'Create a destination first.' });
      return;
    }

    const payload = {
      destinationId: targetDestId,
      title,
      shortDescription,
      fullDescription,
      price: Number(price),
      durationDays: Number(durationDays),
      durationNights: Number(durationNights),
      durationLabel: `${durationDays} Days / ${durationNights} Nights`,
      maxTravellers: Number(maxTravellers),
      includedServices: includedText.split('\n').map((s) => s.trim()).filter(Boolean),
      excludedServices: excludedText.split('\n').map((s) => s.trim()).filter(Boolean),
      isPublished,
      isFeatured,
      isAvailable: true,
      ...(!editingId ? { imageUrls: [imageUrl] } : {}),
    };

    try {
      if (editingId) {
        await adminService.updatePackage(editingId, payload);
        onFeedback({ type: 'success', text: 'Package updated.' });
      } else {
        await adminService.createPackage(payload);
        onFeedback({ type: 'success', text: 'Package created.' });
      }
      resetForm();
      queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
      queryClient.invalidateQueries({ queryKey: ['packages'] });
    } catch (err) {
      onFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  async function handleAddAvailability(e: React.FormEvent) {
    e.preventDefault();
    if (!availPkgId || !availDate) return;
    try {
      await adminService.addPackageAvailability(availPkgId, {
        travelDate: availDate,
        totalCapacity: Number(availCap),
        isAvailable: true,
      });
      onFeedback({ type: 'success', text: 'Travel date availability saved.' });
      setAvailDate('');
      queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
    } catch (err) {
      onFeedback({ type: 'error', text: extractApiError(err) });
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <form className="ct-glass" onSubmit={handleSubmit}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
          {editingId ? 'Edit Travel Package' : 'Create Travel Package'}
        </h2>
        <div className="form-row">
          <div className="form-group">
            <label>Destination</label>
            <select
              value={destinationId || destinations[0]?.id || ''}
              onChange={(e) => setDestinationId(e.target.value)}
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.country})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Package Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Price (USD)</label>
            <input type="number" min={1} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Max Travellers</label>
            <input type="number" min={1} value={maxTravellers} onChange={(e) => setMaxTravellers(e.target.value)} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Days</label>
            <input type="number" min={1} value={durationDays} onChange={(e) => setDurationDays(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Nights</label>
            <input type="number" min={0} value={durationNights} onChange={(e) => setDurationNights(e.target.value)} required />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Primary Image URL or Upload</label>
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Upload Package Image</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
          </div>
        </div>
        <div className="form-group">
          <label>Short Description</label>
          <input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Full Description</label>
          <textarea value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Included Services (one per line)</label>
            <textarea value={includedText} onChange={(e) => setIncludedText(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Excluded Services (one per line)</label>
            <textarea value={excludedText} onChange={(e) => setExcludedText(e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Published</label>
            <select value={String(isPublished)} onChange={(e) => setIsPublished(e.target.value === 'true')}>
              <option value="true">Published</option>
              <option value="false">Draft / Unpublished</option>
            </select>
          </div>
          <div className="form-group">
            <label>Featured</label>
            <select value={String(isFeatured)} onChange={(e) => setIsFeatured(e.target.value === 'true')}>
              <option value="false">Standard</option>
              <option value="true">Featured</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.7rem' }}>
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Update Package' : 'Create Package'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline btn-sm" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <form className="ct-glass" onSubmit={handleAddAvailability}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Manage Travel Dates &amp; Capacity</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Package</label>
            <select value={availPkgId || packages[0]?.id || ''} onChange={(e) => setAvailPkgId(e.target.value)}>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Travel Date</label>
            <input type="date" value={availDate} onChange={(e) => setAvailDate(e.target.value)} required />
          </div>
        </div>
        <div className="form-group" style={{ maxWidth: 220 }}>
          <label>Capacity</label>
          <input type="number" min={1} value={availCap} onChange={(e) => setAvailCap(e.target.value)} required />
        </div>
        <button type="submit" className="btn btn-primary btn-sm">
          Add / Update Date Slot
        </button>
      </form>

      <div className="ct-glass">
        <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>All Travel Packages</h2>
        {isLoading ? (
          <p>Loading…</p>
        ) : (
          <div className="ct-table-wrap">
            <table className="ct-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Destination</th>
                  <th>Price</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {packages.map((p) => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-main)', fontWeight: 600 }}>{p.title}</td>
                    <td>{p.destination?.name}</td>
                    <td>${Number(p.price).toLocaleString()}</td>
                    <td>{p.durationLabel}</td>
                    <td>
                      <span className={`ct-badge ${p.isPublished ? 'ct-badge-success' : 'ct-badge-warning'}`}>
                        {p.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => loadForEdit(p)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          await adminService.updatePackage(p.id, { isPublished: !p.isPublished });
                          queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
                        }}
                      >
                        {p.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={async () => {
                          await adminService.deletePackage(p.id);
                          queryClient.invalidateQueries({ queryKey: ['admin-packages'] });
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
