'use client';

import { useState, useEffect } from 'react';
import { statsApi } from '@/lib/api';

export default function Home() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await statsApi.getDashboard();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <div className="loading" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '12px', color: '#999' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700' }}>Dashboard</h1>
        <button className="btn btn-secondary" onClick={fetchStats}>
          Refresh
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card">
          <h3 style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>Total Borrowers</h3>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#0070f3' }}>
            {stats?.totalBorrowers || 0}
          </p>
        </div>

        <div className="card">
          <h3 style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>Contacted</h3>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#f57c00' }}>
            {stats?.contacted || 0}
          </p>
        </div>

        <div className="card">
          <h3 style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>Promise to Pay</h3>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#388e3c' }}>
            {stats?.ptp || 0}
          </p>
        </div>

        <div className="card">
          <h3 style={{ color: '#666', fontSize: '14px', marginBottom: '8px' }}>Disputes</h3>
          <p style={{ fontSize: '32px', fontWeight: '700', color: '#d32f2f' }}>
            {stats?.disputes || 0}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '16px', fontSize: '20px' }}>Status Breakdown</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
          {stats?.statusBreakdown && Object.entries(stats.statusBreakdown).map(([status, count]) => (
            <div key={status} style={{ textAlign: 'center', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
              <div style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>{count as number}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>{status}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 style={{ marginBottom: '16px', fontSize: '20px' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <a href="/borrowers">
            <button className="btn btn-primary">Upload Borrowers</button>
          </a>
          <a href="/campaigns">
            <button className="btn btn-primary">Create Campaign</button>
          </a>
        </div>
      </div>

      {stats?.totalBorrowers === 0 && (
        <div className="card" style={{ marginTop: '30px', backgroundColor: '#e3f2fd' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>👋 Getting Started</h3>
          <p style={{ color: '#666', marginBottom: '12px' }}>
            Welcome! Here's how to get started:
          </p>
          <ol style={{ color: '#666', marginLeft: '20px' }}>
            <li>Upload a CSV of borrowers</li>
            <li>Create a campaign with filters</li>
            <li>Run the campaign to generate AI messages</li>
            <li>Chat with borrowers to simulate conversations</li>
          </ol>
        </div>
      )}
    </div>
  )
}
