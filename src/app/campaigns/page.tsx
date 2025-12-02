'use client';

import { useState, useEffect } from 'react';
import { campaignsApi } from '@/lib/api';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    channel: 'WHATSAPP',
    minDaysOverdue: '',
    maxDaysOverdue: '',
  });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const response = await campaignsApi.getAll();
      if (response.success) {
        setCampaigns(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      alert('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      alert('Campaign name is required');
      return;
    }

    try {
      setCreating(true);

      const payload: any = {
        name: formData.name,
        description: formData.description,
        channel: formData.channel,
        filters: {},
      };

      if (formData.minDaysOverdue) {
        payload.filters.minDaysOverdue = parseInt(formData.minDaysOverdue);
      }
      if (formData.maxDaysOverdue) {
        payload.filters.maxDaysOverdue = parseInt(formData.maxDaysOverdue);
      }

      const response = await campaignsApi.create(payload);

      if (response.success) {
        alert('Campaign created successfully!');
        setShowForm(false);
        setFormData({
          name: '',
          description: '',
          channel: 'WHATSAPP',
          minDaysOverdue: '',
          maxDaysOverdue: '',
        });
        fetchCampaigns();
      } else {
        alert(`Failed: ${response.error}`);
      }
    } catch (error: any) {
      console.error('Create error:', error);
      alert('Failed to create campaign');
    } finally {
      setCreating(false);
    }
  };

  const handleRunCampaign = async (campaignId: string, campaignName: string) => {
    if (!confirm(`Run campaign "${campaignName}"? This will generate AI messages for matching borrowers.`)) {
      return;
    }

    try {
      const response = await campaignsApi.run(campaignId);

      if (response.success) {
        alert(response.message || 'Campaign executed successfully!');
        fetchCampaigns();
      } else {
        alert(`Failed: ${response.error}`);
      }
    } catch (error: any) {
      console.error('Run campaign error:', error);
      alert('Failed to run campaign');
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      DRAFT: '#999',
      RUNNING: '#f57c00',
      PAUSED: '#757575',
      COMPLETED: '#388e3c',
    };
    return (
      <span
        style={{
          backgroundColor: colors[status] || '#999',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '12px',
          fontSize: '12px',
          fontWeight: '500',
        }}
      >
        {status}
      </span>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700' }}>Campaigns</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Create Campaign'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>Create New Campaign</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Campaign Name *</label>
              <input
                type="text"
                className="form-input"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., 30-60 Days Overdue Reminder"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Channel</label>
              <select
                className="form-select"
                value={formData.channel}
                onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
              >
                <option value="WHATSAPP">WhatsApp</option>
                <option value="SMS">SMS</option>
                <option value="EMAIL">Email</option>
                <option value="MIXED">Mixed (Use borrower preference)</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Min Days Overdue</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.minDaysOverdue}
                  onChange={(e) => setFormData({ ...formData, minDaysOverdue: e.target.value })}
                  placeholder="e.g., 30"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Max Days Overdue</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.maxDaysOverdue}
                  onChange={(e) => setFormData({ ...formData, maxDaysOverdue: e.target.value })}
                  placeholder="e.g., 60"
                  min="0"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={creating}>
              {creating ? 'Creating...' : 'Create Campaign'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loading" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '12px', color: '#999' }}>Loading campaigns...</p>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#999' }}>No campaigns yet. Create your first campaign!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {campaigns.map((campaign) => (
            <div key={campaign._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                    {campaign.name}
                  </h3>
                  {campaign.description && (
                    <p style={{ color: '#666', marginBottom: '12px' }}>{campaign.description}</p>
                  )}
                  <div style={{ display: 'flex', gap: '16px', fontSize: '14px', color: '#666' }}>
                    <span>Channel: <strong>{campaign.channel}</strong></span>
                    <span>Borrowers: <strong>{campaign.totalBorrowers || 0}</strong></span>
                    <span>Messages: <strong>{campaign.messagesGenerated || 0}</strong></span>
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '12px', color: '#999' }}>
                    Created: {new Date(campaign.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  {getStatusBadge(campaign.status)}
                  {campaign.status === 'DRAFT' && (
                    <button
                      className="btn btn-primary"
                      onClick={() => handleRunCampaign(campaign._id, campaign.name)}
                    >
                      Run Campaign
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
