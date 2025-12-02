'use client';

import { useState, useEffect } from 'react';
import { borrowersApi } from '@/lib/api';

export default function BorrowersPage() {
  const [borrowers, setBorrowers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchBorrowers();
  }, [filterStatus]);

  const fetchBorrowers = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filterStatus) params.status = filterStatus;

      const response = await borrowersApi.getAll(params);
      if (response.success) {
        setBorrowers(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching borrowers:', error);
      alert('Failed to load borrowers');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const response = await borrowersApi.uploadCSV(file);

      if (response.success) {
        alert(response.message || 'Upload successful!');
        fetchBorrowers();
      } else {
        alert(`Upload failed: ${response.error}`);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      alert('Failed to upload CSV');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset file input
    }
  };

  const getStatusBadgeClass = (status: string) => {
    const classMap: Record<string, string> = {
      NEW: 'badge-new',
      CONTACTED: 'badge-contacted',
      PTP: 'badge-ptp',
      DISPUTE: 'badge-dispute',
      UNRESPONSIVE: 'badge-unresponsive',
    };
    return `badge ${classMap[status] || ''}`;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700' }}>Borrowers</h1>

        <div>
          <label htmlFor="csv-upload" className="btn btn-primary" style={{ cursor: 'pointer' }}>
            {uploading ? 'Uploading...' : 'Upload CSV'}
          </label>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
            disabled={uploading}
          />
        </div>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <label style={{ fontWeight: '500' }}>Filter by Status:</label>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: '200px' }}
          >
            <option value="">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="PTP">Promise to Pay</option>
            <option value="DISPUTE">Dispute</option>
            <option value="UNRESPONSIVE">Unresponsive</option>
          </select>
          <button className="btn btn-secondary" onClick={fetchBorrowers}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <div className="loading" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '12px', color: '#999' }}>Loading borrowers...</p>
        </div>
      ) : borrowers.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ color: '#999' }}>No borrowers found. Upload a CSV to get started!</p>
        </div>
      ) : (
        <div className="card" style={{ padding: '0', overflow: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Amount Due</th>
                <th>Days Overdue</th>
                <th>Status</th>
                <th>Channel</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {borrowers.map((borrower) => (
                <tr key={borrower._id}>
                  <td style={{ fontWeight: '500' }}>{borrower.name}</td>
                  <td>{borrower.phone}</td>
                  <td>{borrower.email}</td>
                  <td style={{ fontWeight: '600', color: '#d32f2f' }}>${borrower.amountDue}</td>
                  <td>{borrower.daysOverdue} days</td>
                  <td>
                    <span className={getStatusBadgeClass(borrower.status)}>
                      {borrower.status}
                    </span>
                  </td>
                  <td>{borrower.preferredChannel}</td>
                  <td>
                    <a href={`/chat/${borrower._id}`}>
                      <button className="btn btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                        Chat
                      </button>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card" style={{ marginTop: '20px', backgroundColor: '#f8f9fa' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>CSV Format Example</h3>
        <pre style={{ fontSize: '12px', overflow: 'auto', padding: '12px', backgroundColor: 'white', borderRadius: '4px' }}>
{`name,phone,email,amountDue,daysOverdue,preferredChannel,riskScore
John Doe,+1234567890,john@example.com,1500,45,WHATSAPP,3
Jane Smith,+1987654321,jane@example.com,2500,60,EMAIL,4`}
        </pre>
      </div>
    </div>
  );
}
