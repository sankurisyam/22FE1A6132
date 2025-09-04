import React, { useState } from 'react';

const API_BASE = 'http://localhost:3000';

export default function UrlShortener() {
  const [url, setUrl] = useState('');
  const [shortcode, setShortcode] = useState('');
  const [validity, setValidity] = useState('');
  const [result, setResult] = useState(null);
  const [statsCode, setStatsCode] = useState('');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);

  const createShortUrl = async () => {
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const body = { url };
      if (shortcode.trim()) body.shortcode = shortcode.trim();
      if (validity.trim()) body.validity = parseInt(validity.trim(), 10);

      const res = await fetch(`${API_BASE}/shorturls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create short URL');
      }
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    setError(null);
    setStats(null);
    if (!statsCode.trim()) {
      setError('Enter a shortcode to fetch stats');
      return;
    }
    setLoadingStats(true);
    try {
      const res = await fetch(`${API_BASE}/shorturls/${statsCode.trim()}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to fetch stats');
      }
      const data = await res.json();
      setStats(data);
    } catch (e) {
      setError(e.message);
    }
    setLoadingStats(false);
  };

  return (
    <div style={{ maxWidth: 600, margin: 'auto', fontFamily: 'Arial, sans-serif' }}>
      <h1>URL Shortener</h1>

      <h2>Create Short URL</h2>
      <input
        type="text"
        placeholder="Original URL"
        value={url}
        onChange={e => setUrl(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <input
        type="text"
        placeholder="Custom Shortcode (optional)"
        value={shortcode}
        onChange={e => setShortcode(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <input
        type="number"
        placeholder="Validity (minutes, optional)"
        value={validity}
        onChange={e => setValidity(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
        min="1"
      />
      <button onClick={createShortUrl} disabled={loading} style={{ padding: '10px 20px' }}>
        {loading ? 'Creating...' : 'Create Short URL'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {result && (
        <div style={{ marginTop: 16, padding: 12, backgroundColor: '#f0f0f0' }}>
          <p>
            <strong>Short Link:</strong>{' '}
            <a href={result.shortLink} target="_blank" rel="noreferrer">
              {result.shortLink}
            </a>
          </p>
          <p>
            <strong>Expiry:</strong> {new Date(result.expiry).toLocaleString()}
          </p>
        </div>
      )}

      <hr style={{ margin: '40px 0' }} />

      <h2>Get Stats</h2>
      <input
        type="text"
        placeholder="Enter shortcode"
        value={statsCode}
        onChange={e => setStatsCode(e.target.value)}
        style={{ width: '100%', padding: 8, marginBottom: 8 }}
      />
      <button onClick={fetchStats} disabled={loadingStats} style={{ padding: '10px 20px' }}>
        {loadingStats ? 'Loading...' : 'Fetch Stats'}
      </button>

      {stats && (
        <div style={{ marginTop: 16, padding: 12, backgroundColor: '#f9f9f9' }}>
          <p><strong>Shortcode:</strong> {stats.shortcode}</p>
          <p><strong>Original URL:</strong> <a href={stats.url} target="_blank" rel="noreferrer">{stats.url}</a></p>
          <p><strong>Created At:</strong> {new Date(stats.createdAt).toLocaleString()}</p>
          <p><strong>Expiry:</strong> {new Date(stats.expiry).toLocaleString()}</p>
          <p><strong>Total Clicks:</strong> {stats.totalClicks}</p>

          {stats.clicks.length > 0 && (
            <div>
              <h3>Clicks:</h3>
              <ul>
                {stats.clicks.map((click, i) => (
                  <li key={i}>
                    {new Date(click.timestamp).toLocaleString()} - Referrer: {click.referrer} - Geo: {click.geo}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
