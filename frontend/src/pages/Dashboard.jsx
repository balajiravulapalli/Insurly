import React, { useState } from 'react';
import { Shield, Pause, CloudRain } from 'lucide-react';

const PAYOUT_HISTORY = [
    { date: 'Apr 15, 2026', event: 'Heavy Rain > 15mm/hr', amount: 900, time: '63s' },
    { date: 'Apr 9, 2026', event: 'AQI Spike > 300', amount: 900, time: '51s' },
    { date: 'Apr 3, 2026', event: 'Heavy Rain > 20mm/hr', amount: 900, time: '58s' },
];

const FORECAST = [
    { day: 'Thu', risk: 'High', prob: 72, color: 'var(--color-danger)' },
    { day: 'Fri', risk: 'High', prob: 68, color: 'var(--color-danger)' },
    { day: 'Sat', risk: 'Med', prob: 44, color: 'var(--color-warning)' },
    { day: 'Sun', risk: 'Low', prob: 18, color: 'var(--color-success)' },
    { day: 'Mon', risk: 'Low', prob: 12, color: 'var(--color-success)' },
];

export default function Dashboard() {
    const [paused, setPaused] = useState(false);
    const earningsProtected = 4820;
    const totalClaimed = 2700;
    const activeWeek = 5;

    return (
        <div style={{ paddingTop: '10px', paddingBottom: '20px' }}>
            <div className="flex-between mb-2">
                <div>
                    <h2 style={{ fontSize: '22px' }}>Worker Dashboard</h2>
                    <p className="text-sm text-muted mt-1">Rahul Sharma · Zomato, Mumbai</p>
                </div>
                <div className="badge green">Risk: Low (25)</div>
            </div>

            {/* 3 Key Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '20px' }}>
                <div className="card" style={{ margin: 0, padding: '16px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>Earnings Protected</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary)' }}>₹{earningsProtected.toLocaleString()}</div>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '3px' }}>this week</div>
                </div>
                <div className="card" style={{ margin: 0, padding: '16px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>Claimed</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-success)' }}>₹{totalClaimed.toLocaleString()}</div>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '3px' }}>3 payouts</div>
                </div>
                <div className="card" style={{ margin: 0, padding: '16px 12px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>Coverage</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-white)' }}>Week {activeWeek}</div>
                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '3px' }}>active</div>
                </div>
            </div>

            {/* Active Policy Card */}
            <div className="card" style={{
                background: paused ? 'rgba(255,255,255,0.02)' : 'linear-gradient(135deg, rgba(0,229,255,0.07) 0%, rgba(124,77,255,0.07) 100%)',
                borderColor: paused ? 'var(--glass-border)' : 'rgba(0,229,255,0.25)',
                marginBottom: '16px'
            }}>
                <div className="flex-between">
                    <div className="flex-row">
                        <Shield size={20} color={paused ? 'var(--color-text-muted)' : 'var(--color-primary)'} />
                        <div>
                            <h3 style={{ margin: 0, fontSize: '16px' }}>Standard Tier</h3>
                            <p className="text-muted" style={{ fontSize: '12px', marginTop: '2px' }}>₹900 max income replacement</p>
                        </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <h2 style={{ fontSize: '22px', margin: 0 }}>₹104<span className="text-sm text-muted">/wk</span></h2>
                        <div style={{ fontSize: '11px', color: paused ? 'var(--color-warning)' : 'var(--color-success)', marginTop: '3px' }}>
                            {paused ? '⏸ Paused' : '● Active · Auto-Renew On'}
                        </div>
                    </div>
                </div>

                {!paused && (
                    <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px', padding: '12px' }}>
                        <div className="flex-between text-sm" style={{ marginBottom: '6px' }}>
                            <span className="text-muted">Premium paid</span>
                            <span className="text-muted">Earnings shielded</span>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${Math.round((104 / earningsProtected) * 100)}%`, height: '100%', background: 'var(--color-primary)', borderRadius: '3px' }}></div>
                        </div>
                        <div className="flex-between text-sm mt-1">
                            <span style={{ color: 'var(--color-primary)' }}>₹104</span>
                            <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>₹{earningsProtected.toLocaleString()} — {Math.round(earningsProtected / 104)}x ROI</span>
                        </div>
                    </div>
                )}

                <button className={`btn ${paused ? 'btn-secondary' : 'btn-warning'}`}
                    onClick={() => setPaused(!paused)}
                    style={{ marginTop: '14px', padding: '10px', fontSize: '14px' }}>
                    <Pause size={14} style={{ display: 'inline', marginRight: 6 }} />
                    {paused ? 'Resume Coverage' : 'Pause Coverage'}
                </button>
            </div>

            {/* Disruption Forecast */}
            <div className="card" style={{ marginBottom: '16px' }}>
                <div className="flex-between mb-2">
                    <div className="flex-row">
                        <CloudRain size={18} color="var(--color-warning)" />
                        <h3 style={{ margin: 0, fontSize: '15px' }}>5-Day Disruption Forecast</h3>
                    </div>
                    <div className="badge yellow">Thu–Fri: HIGH</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px', textAlign: 'center' }}>
                    {FORECAST.map((f) => (
                        <div key={f.day} style={{
                            padding: '10px 4px', background: 'rgba(0,0,0,0.2)', borderRadius: '10px',
                            border: `1px solid ${f.prob > 60 ? 'rgba(255,23,68,0.3)' : 'var(--glass-border)'}`
                        }}>
                            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>{f.day}</div>
                            <div style={{ fontSize: '17px', fontWeight: 700, color: f.color }}>{f.prob}%</div>
                            <div style={{ fontSize: '10px', color: f.color, marginTop: '2px' }}>{f.risk}</div>
                        </div>
                    ))}
                </div>
                <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '10px' }}>
                    IMD forecast + historical claim correlation · Updated 2h ago
                </p>
            </div>

            {/* Payout History */}
            <h3 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>Recent Payouts</h3>
            {PAYOUT_HISTORY.map((p, idx) => (
                <div key={idx} className="card animate-slide-up" style={{ padding: '14px 18px', margin: '0 0 10px 0', animationDelay: `${idx * 0.1}s` }}>
                    <div className="flex-between">
                        <div className="flex-row">
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--color-success)', flexShrink: 0 }}></div>
                            <div>
                                <div style={{ fontSize: '14px', fontWeight: 500 }}>{p.event}</div>
                                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>{p.date} · settled in {p.time}</div>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-success)' }}>₹{p.amount}</div>
                            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>UPI instant</div>
                        </div>
                    </div>
                </div>
            ))}

            <h3 style={{ margin: '20px 0 12px 0', fontSize: '16px' }}>Premium History</h3>
            <div className="card text-sm">
                <div className="flex-between"><span>Week Apr 14 – Apr 20</span><span className="badge green">₹104 Paid</span></div>
                <div className="flex-between mt-1"><span>Week Apr 7 – Apr 13</span><span className="badge green">₹104 Paid</span></div>
                <div className="flex-between mt-1"><span>Week Mar 31 – Apr 6</span><span className="badge green">₹104 Paid</span></div>
            </div>
        </div>
    );
}
