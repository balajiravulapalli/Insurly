import React, { useEffect, useState } from 'react';
import { Users, IndianRupee, ShieldAlert, CheckCircle, XCircle, AlertCircle, TrendingDown, BarChart2 } from 'lucide-react';

const LOSS_DATA = [
    { week: 'Wk1', ratio: 72 }, { week: 'Wk2', ratio: 79 },
    { week: 'Wk3', ratio: 68 }, { week: 'Wk4', ratio: 63 },
    { week: 'Wk5', ratio: 58 }, { week: 'Wk6', ratio: 61 },
];

const PREDICT_DATA = [
    { region: 'Kurnool AP', risk: 'High', prob: 78, claims: 342, payout: '₹1.4L', badgeClass: 'red' },
    { region: 'Hyderabad', risk: 'Medium', prob: 51, claims: 180, payout: '₹72K', badgeClass: 'yellow' },
    { region: 'Bengaluru', risk: 'Medium', prob: 44, claims: 155, payout: '₹62K', badgeClass: 'yellow' },
    { region: 'Chennai', risk: 'Low', prob: 19, claims: 48, payout: '₹19K', badgeClass: 'green' },
];

const maxRatio = 90;

export default function Admin() {
    const [stats, setStats] = useState({
        total_active_policies: 1254,
        total_payout_liability: 245000,
        flags_raised: 18,
        claims: [
            { id: 101, user_name: 'Rahul Sharma', disruption_type: 'Heavy Rain', status: 'Approved', fraud_score: 12 },
            { id: 102, user_name: 'Amit Kumar', disruption_type: 'Heavy Rain', status: 'Flagged', fraud_score: 55 },
            { id: 103, user_name: 'Suresh P', disruption_type: 'AQI Spike', status: 'Rejected', fraud_score: 92 },
        ]
    });
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        async function fetchStats() {
            try {
                const BE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
                const res = await fetch(`${BE_URL}/api/admin/dashboard`);
                const data = await res.json();
                if (data && data.claims) setStats(data);
            } catch (e) { /* keep mock data */ }
        }
        fetchStats();
    }, []);

    const getFraudIcon = (score) => {
        if (score > 80) return <XCircle color="var(--color-danger)" size={16} />;
        if (score > 40) return <AlertCircle color="var(--color-warning)" size={16} />;
        return <CheckCircle color="var(--color-success)" size={16} />;
    };

    const lossRatio = 61;

    return (
        <div style={{ paddingBottom: '30px', paddingTop: '10px' }} className="animate-fade-in">
            <h2 style={{ fontSize: '22px' }}>Insurer Command Center</h2>
            <p className="text-sm text-muted mt-1 mb-2">Platform Overview · Fraud AI · Predictive Analytics</p>

            {/* Tab switcher */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: 'rgba(255,255,255,0.04)', padding: '4px', borderRadius: '10px' }}>
                {['overview', 'fraud', 'predict'].map(t => (
                    <button key={t} onClick={() => setActiveTab(t)} style={{
                        flex: 1, padding: '8px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 600,
                        background: activeTab === t ? 'rgba(0,229,255,0.15)' : 'transparent',
                        color: activeTab === t ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        transition: 'all 0.2s ease'
                    }}>
                        {t === 'overview' ? 'Overview' : t === 'fraud' ? 'Fraud Queue' : 'Predict'}
                    </button>
                ))}
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
                <>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }} className="mt-2 text-center">
                        <div className="card" style={{ marginBottom: 0, padding: '20px 10px' }}>
                            <div style={{ background: 'rgba(0, 229, 255, 0.1)', padding: '12px', borderRadius: '50%', width: '50px', height: '50px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Users size={24} color="var(--color-primary)" />
                            </div>
                            <h2 className="mt-1" style={{ fontSize: '28px' }}>{stats.total_active_policies.toLocaleString()}</h2>
                            <span className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>Active Policies</span>
                        </div>
                        <div className="card" style={{ marginBottom: 0, padding: '20px 10px' }}>
                            <div style={{ background: 'rgba(0, 230, 118, 0.1)', padding: '12px', borderRadius: '50%', width: '50px', height: '50px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <IndianRupee size={24} color="var(--color-success)" />
                            </div>
                            <h2 className="mt-1" style={{ fontSize: '24px' }}>₹{(stats.total_payout_liability / 1000).toFixed(1)}k</h2>
                            <span className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>Liability</span>
                        </div>
                        <div className="card" style={{ marginBottom: 0, padding: '20px 10px', gridColumn: 'span 2', background: 'linear-gradient(135deg, rgba(255, 23, 68, 0.1) 0%, rgba(30,0,0,0.5) 100%)', borderColor: 'rgba(255, 23, 68, 0.3)' }}>
                            <div className="flex-row" style={{ justifyContent: 'center' }}>
                                <ShieldAlert size={28} color="var(--color-danger)" />
                                <h2 style={{ fontSize: '32px', color: 'var(--color-danger)', margin: 0 }}>{stats.flags_raised}</h2>
                            </div>
                            <span className="text-xs text-muted mt-1" style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '1px' }}>Fraud Flags Awaiting Review</span>
                        </div>
                    </div>

                    {/* Loss Ratio Chart */}
                    <h3 style={{ margin: '24px 0 14px 0', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <TrendingDown size={18} color="var(--color-success)" /> Loss Ratio Trend
                        <span className="badge green" style={{ marginLeft: 'auto' }}>{lossRatio}% — Healthy</span>
                    </h3>
                    <div className="card" style={{ padding: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '100px', marginBottom: '8px' }}>
                            {LOSS_DATA.map((d, i) => (
                                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                    <div style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>{d.ratio}%</div>
                                    <div style={{
                                        width: '100%', borderRadius: '4px 4px 0 0',
                                        height: `${(d.ratio / maxRatio) * 80}px`,
                                        background: d.ratio > 70 ? 'rgba(255,23,68,0.5)' : d.ratio > 60 ? 'rgba(255,171,0,0.5)' : 'rgba(0,230,118,0.5)',
                                        border: `1px solid ${d.ratio > 70 ? 'rgba(255,23,68,0.8)' : d.ratio > 60 ? 'rgba(255,171,0,0.8)' : 'rgba(0,230,118,0.8)'}`,
                                        transition: 'height 0.5s ease'
                                    }}></div>
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            {LOSS_DATA.map((d, i) => (
                                <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: '11px', color: 'var(--color-text-muted)', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '6px' }}>{d.week}</div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: '12px', marginTop: '12px', fontSize: '11px', color: 'var(--color-text-muted)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(255,23,68,0.5)', display: 'inline-block' }}></span> High (&gt;70%)</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(255,171,0,0.5)', display: 'inline-block' }}></span> Medium</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><span style={{ width: '8px', height: '8px', borderRadius: '2px', background: 'rgba(0,230,118,0.5)', display: 'inline-block' }}></span> Healthy</span>
                        </div>
                    </div>
                </>
            )}

            {/* FRAUD QUEUE TAB */}
            {activeTab === 'fraud' && (
                <>
                    <div className="card" style={{ background: 'linear-gradient(135deg, rgba(255,23,68,0.08) 0%, rgba(30,0,0,0.4) 100%)', borderColor: 'rgba(255,23,68,0.3)', marginBottom: '16px', padding: '14px 18px' }}>
                        <div className="flex-row">
                            <ShieldAlert size={20} color="var(--color-danger)" />
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '14px' }}>Advanced Fraud Detection Active</div>
                                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>GPS spoofing · Weather mismatch · Velocity anomaly · Device fingerprint</div>
                            </div>
                        </div>
                    </div>

                    {/* Fraud signal bars */}
                    {[
                        { label: 'GPS Spoofing Likelihood', score: 87, note: 'Location jump 34km in 4 min, device ID mismatch', color: 'var(--color-danger)' },
                        { label: 'Weather Claim Validity', score: 43, note: 'IMD: 2.1mm recorded vs 40mm+ claimed', color: 'var(--color-warning)' },
                        { label: 'Claim Velocity Anomaly', score: 91, note: '7 claims in 8 days; platform avg is 1.2/week', color: 'var(--color-danger)' },
                        { label: 'Device Fingerprint Trust', score: 94, note: 'Consistent device + SIM + app version', color: 'var(--color-success)' },
                    ].map((s, i) => (
                        <div key={i} className="card" style={{ padding: '14px 18px', marginBottom: '10px' }}>
                            <div className="flex-between" style={{ marginBottom: '6px' }}>
                                <span style={{ fontSize: '13px', fontWeight: 500 }}>{s.label}</span>
                                <span style={{ fontSize: '14px', fontWeight: 700, color: s.color }}>{s.score}%</span>
                            </div>
                            <div style={{ height: '5px', background: 'rgba(255,255,255,0.08)', borderRadius: '3px', overflow: 'hidden', marginBottom: '6px' }}>
                                <div style={{ width: `${s.score}%`, height: '100%', background: s.color, borderRadius: '3px', transition: 'width 0.8s ease' }}></div>
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>{s.note}</div>
                        </div>
                    ))}

                    <h3 style={{ margin: '20px 0 12px 0', fontSize: '16px' }}>AI Fraud Engine Queue</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {stats.claims.map((c, idx) => (
                            <div key={idx} className="card animate-slide-up" style={{ margin: 0, padding: '16px', animationDelay: `${idx * 0.1}s` }}>
                                <div className="flex-between mb-1">
                                    <strong style={{ fontSize: '15px' }}>{c.user_name}</strong>
                                    <span className={`badge ${c.fraud_score > 80 ? 'red' : c.fraud_score > 50 ? 'yellow' : 'green'} flex-row`} style={{ gap: '4px' }}>
                                        {getFraudIcon(c.fraud_score)} Risk: {c.fraud_score}
                                    </span>
                                </div>
                                <div className="flex-between text-muted mt-1" style={{ fontSize: '13px' }}>
                                    <span style={{ background: 'rgba(255,255,255,0.05)', padding: '4px 8px', borderRadius: '4px' }}>{c.disruption_type}</span>
                                    <span className={`badge ${c.status === 'Approved' ? 'green' : c.status === 'Flagged' ? 'yellow' : 'red'}`}>{c.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {/* PREDICTIVE ANALYTICS TAB */}
            {activeTab === 'predict' && (
                <>
                    <div className="card" style={{ padding: '14px 18px', marginBottom: '16px', borderColor: 'rgba(0,229,255,0.2)' }}>
                        <div className="flex-row">
                            <BarChart2 size={18} color="var(--color-primary)" />
                            <div>
                                <div style={{ fontWeight: 600, fontSize: '14px' }}>Next-Week Forecast</div>
                                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '2px' }}>IMD 7-day forecast × historical claim correlation · Updated 2h ago</div>
                            </div>
                        </div>
                    </div>

                    {PREDICT_DATA.map((r, i) => (
                        <div key={i} className="card animate-slide-up" style={{ padding: '16px 18px', marginBottom: '10px', animationDelay: `${i * 0.1}s` }}>
                            <div className="flex-between mb-1">
                                <strong style={{ fontSize: '15px' }}>{r.region}</strong>
                                <span className={`badge ${r.badgeClass}`}>{r.risk} · {r.prob}%</span>
                            </div>
                            <div style={{ height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden', margin: '10px 0' }}>
                                <div style={{
                                    width: `${r.prob}%`, height: '100%', borderRadius: '2px',
                                    background: r.prob > 60 ? 'var(--color-danger)' : r.prob > 40 ? 'var(--color-warning)' : 'var(--color-success)'
                                }}></div>
                            </div>
                            <div className="flex-between text-muted" style={{ fontSize: '13px' }}>
                                <span>~{r.claims} likely claims</span>
                                <span style={{ color: 'var(--color-white)', fontWeight: 600 }}>Est. {r.payout}</span>
                            </div>
                        </div>
                    ))}

                    <div className="card" style={{ background: 'rgba(0,0,0,0.2)', padding: '14px 18px' }}>
                        <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '6px' }}>Total next-week exposure</div>
                        <div style={{ fontSize: '24px', fontWeight: 700 }}>₹2.53L</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-warning)', marginTop: '4px' }}>⚠ Pre-fund reserve recommended: ₹3L</div>
                    </div>
                </>
            )}
        </div>
    );
}
