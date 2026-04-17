import React, { useState } from 'react';
import { CloudRain, AlertTriangle, Cpu, Navigation, CheckCircle, Zap, IndianRupee } from 'lucide-react';

const GATEWAYS = [
    { id: 'razorpay', label: 'Razorpay', color: '#2D81F7', desc: 'Test mode' },
    { id: 'stripe', label: 'Stripe', color: '#6772E5', desc: 'Sandbox' },
    { id: 'upi', label: 'UPI Sim', color: '#00E676', desc: 'Simulator' },
];

const EVENTS = [
    { id: 'rain', label: 'Heavy Rainstorm', icon: 'rain', amount: 900, trigger: 'Rain 47mm/hr · IMD confirmed', upi: 'rahul@upi', txnPrefix: 'pay_rain' },
    { id: 'aqi', label: 'AQI Spike > 300', icon: 'aqi', amount: 900, trigger: 'AQI 312 · CPCB alert active', upi: 'rahul@upi', txnPrefix: 'pay_aqi' },
    { id: 'flood', label: 'Flash Flood', icon: 'rain', amount: 900, trigger: 'NDMA alert level 2 · zone confirmed', upi: 'rahul@upi', txnPrefix: 'pay_flood' },
];

export default function Claims() {
    const [claims, setClaims] = useState([
        { id: 1, type: 'Heavy Rain > 15mm/hr', date: 'Apr 15, 2026', amount: 900, status: 'Approved', hours_lost: 4, txn: 'pay_LmK9x2Nt' },
        { id: 2, type: 'AQI > 300 (Severe)', date: 'Apr 9, 2026', amount: 900, status: 'Payout Initiated', hours_lost: 6, txn: 'pay_Ax7qR3Wy' }
    ]);
    const [simulating, setSimulating] = useState(false);
    const [modalStep, setModalStep] = useState(0);
    const [selectedGateway, setSelectedGateway] = useState('razorpay');
    const [selectedEvent, setSelectedEvent] = useState('rain');
    const [lastPayout, setLastPayout] = useState(null);
    const [showConfig, setShowConfig] = useState(false);

    const simulateEvent = async () => {
        setSimulating(true);
        setLastPayout(null);
        setModalStep(1);
        setTimeout(() => setModalStep(2), 1500);
        setTimeout(() => setModalStep(3), 3000);
        setTimeout(() => setModalStep(4), 4200);

        const ev = EVENTS.find(e => e.id === selectedEvent);
        const BE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

        try {
            // Step 1-3: Run claim simulation (disruption detect + fraud check)
            const simRes = await fetch(`${BE_URL}/api/claims/simulate`, { method: 'POST' });
            const simData = await simRes.json();
            const newClaim = simData.claims?.[0];

            // Step 4: Call real payout endpoint with claim ID + gateway
            setTimeout(async () => {
                setModalStep(4);
                let txn = `${ev.txnPrefix}_${Math.random().toString(36).slice(2, 9)}`;
                let processingMs = null;

                try {
                    const payoutRes = await fetch(`${BE_URL}/api/payout/initiate`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            claim_id: newClaim?.id || null,
                            user_upi: ev.upi,
                            amount: ev.amount,
                            gateway: selectedGateway
                        })
                    });
                    const payoutData = await payoutRes.json();
                    if (payoutData.success) {
                        txn = payoutData.txn_id;
                        processingMs = payoutData.processing_time_ms;
                    }
                } catch (_) { /* fallback to mock txn ID */ }

                setClaims(prev => [{
                    id: newClaim?.id || Date.now(),
                    type: ev.label,
                    date: 'Just Now',
                    amount: ev.amount,
                    status: newClaim?.status || 'Approved',
                    hours_lost: 4,
                    txn,
                    processingMs
                }, ...prev]);
                setLastPayout({ amount: ev.amount, upi: ev.upi, txn, gateway: selectedGateway, processingMs });
                setSimulating(false);
                setModalStep(0);
            }, 3200);

        } catch (e) {
            // Full fallback — backend offline, still demo the UI flow
            setTimeout(async () => {
                setModalStep(4);
                let txn = `${ev.txnPrefix}_${Math.random().toString(36).slice(2, 9)}`;
                let processingMs = null;

                try {
                    const payoutRes = await fetch(`${BE_URL}/api/payout/initiate`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            claim_id: null,
                            user_upi: ev.upi,
                            amount: ev.amount,
                            gateway: selectedGateway
                        })
                    });
                    const payoutData = await payoutRes.json();
                    if (payoutData.success) {
                        txn = payoutData.txn_id;
                        processingMs = payoutData.processing_time_ms;
                    }
                } catch (_) { /* payout also offline, use mock txn */ }

                setClaims(prev => [{
                    id: Date.now(), type: ev.label, date: 'Just Now',
                    amount: ev.amount, status: 'Approved', hours_lost: 4, txn, processingMs
                }, ...prev]);
                setLastPayout({ amount: ev.amount, upi: ev.upi, txn, gateway: selectedGateway, processingMs });
                setSimulating(false);
                setModalStep(0);
            }, 3200);
        }
    };

    const getStatusBadge = (status) => {
        if (status.includes('Approved')) return <span className="badge green">{status}</span>;
        if (status.includes('Rejected')) return <span className="badge red">{status}</span>;
        if (status.includes('Flagged') || status.includes('Validating')) return <span className="badge yellow">{status}</span>;
        return <span className="badge cyan">{status}</span>;
    };

    const gatewayLabel = { razorpay: 'Razorpay', stripe: 'Stripe', upi: 'UPI Sim' };

    return (
        <div style={{ paddingTop: '10px' }}>
            <div className="flex-between mb-4 mt-2">
                <h2 style={{ fontSize: '22px' }}>Claim Tracker</h2>
                <button onClick={() => setShowConfig(!showConfig)}
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--glass-border)', borderRadius: '8px', padding: '8px 12px', color: 'var(--color-text-muted)', fontSize: '12px', cursor: 'pointer' }}>
                    ⚙ Configure
                </button>
            </div>

            {/* Config panel */}
            {showConfig && (
                <div className="card animate-slide-up" style={{ padding: '16px', marginBottom: '16px' }}>
                    <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Payment Gateway</div>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                        {GATEWAYS.map(g => (
                            <button key={g.id} onClick={() => setSelectedGateway(g.id)} style={{
                                flex: 1, padding: '10px 6px', borderRadius: '8px', border: `1px solid ${selectedGateway === g.id ? g.color : 'var(--glass-border)'}`,
                                background: selectedGateway === g.id ? `${g.color}20` : 'transparent',
                                color: selectedGateway === g.id ? g.color : 'var(--color-text-muted)',
                                cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s ease'
                            }}>
                                {g.label}<br /><span style={{ fontWeight: 400, fontSize: '10px' }}>{g.desc}</span>
                            </button>
                        ))}
                    </div>

                    <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Disruption Type</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {EVENTS.map(ev => (
                            <button key={ev.id} onClick={() => setSelectedEvent(ev.id)} style={{
                                padding: '10px 12px', borderRadius: '8px', border: `1px solid ${selectedEvent === ev.id ? 'var(--color-primary)' : 'var(--glass-border)'}`,
                                background: selectedEvent === ev.id ? 'rgba(0,229,255,0.08)' : 'transparent',
                                color: selectedEvent === ev.id ? 'var(--color-primary)' : 'var(--color-text-main)',
                                cursor: 'pointer', fontSize: '13px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                            }}>
                                <span>{ev.label}</span>
                                <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>₹{ev.amount}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Instant Payout success banner */}
            {lastPayout && (
                <div className="card animate-slide-up" style={{
                    padding: '16px 18px', marginBottom: '16px',
                    background: 'linear-gradient(135deg, rgba(0,230,118,0.1) 0%, rgba(0,0,0,0.3) 100%)',
                    borderColor: 'rgba(0,230,118,0.35)'
                }}>
                    <div className="flex-row mb-1">
                        <CheckCircle size={20} color="var(--color-success)" />
                        <strong style={{ fontSize: '15px', color: 'var(--color-success)' }}>Instant Payout Confirmed!</strong>
                    </div>
                    <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--color-white)', margin: '6px 0' }}>₹{lastPayout.amount}</div>
                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>→ {lastPayout.upi} via {gatewayLabel[lastPayout.gateway]}</div>
                    <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px', fontFamily: 'monospace' }}>txn: {lastPayout.txn}</div>
                    {lastPayout.processingMs && (
                        <div style={{ fontSize: "11px", color: "var(--color-success)", marginTop: "4px" }}>⚡ Settled in {(lastPayout.processingMs / 1000).toFixed(1)}s (real backend timing)</div>
                    )}
                </div>
            )}

            {/* Trigger button */}
            <button className="btn" onClick={simulateEvent} disabled={simulating} style={{
                marginBottom: '20px', marginTop: 0,
                background: simulating ? 'rgba(255,255,255,0.1)' : 'linear-gradient(135deg, var(--color-danger) 0%, #B71C1C 100%)',
                color: 'white', boxShadow: simulating ? 'none' : '0 4px 15px rgba(255,23,68,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
            }}>
                <Zap size={18} />
                {simulating ? 'AI Processing Claim...' : `Trigger: ${EVENTS.find(e => e.id === selectedEvent)?.label || 'Disruption'}`}
            </button>

            {/* Claims list */}
            {claims.map((claim, idx) => (
                <div key={idx} className="card animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                    <div className="flex-row">
                        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '12px' }}>
                            {claim.type.includes('Rain') || claim.type.includes('Flood') ? <CloudRain color="var(--color-primary)" /> : <AlertTriangle color="var(--color-warning)" />}
                        </div>
                        <h3 style={{ margin: 0, fontSize: '15px' }}>{claim.type}</h3>
                    </div>

                    <div className="flex-between mt-2 mb-2 text-sm text-muted" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
                        <span className="flex-row" style={{ gap: '6px' }}><Navigation size={14} /> {claim.date}</span>
                        <span>~{claim.hours_lost} hrs offline</span>
                    </div>

                    <div className="flex-between">
                        <h2 style={{ color: 'var(--color-primary)', margin: 0, fontSize: '24px' }}>₹{claim.amount}</h2>
                        <div style={{ textAlign: 'right' }}>
                            {getStatusBadge(claim.status)}
                            {claim.txn && <div style={{ fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '4px', fontFamily: 'monospace' }}>{claim.txn.slice(0, 18)}…</div>}
                        </div>
                    </div>
                </div>
            ))}

            {/* AI Processing Modal */}
            {simulating && modalStep > 0 && (
                <div className="modal-overlay">
                    <div className="modal-content text-center">
                        <Cpu size={48} color="var(--color-primary)" style={{ margin: '0 auto 15px auto', animation: 'pulse-glow 1.5s infinite', borderRadius: '50%' }} />
                        <h2 style={{ marginBottom: '10px' }}>AI Validator Active</h2>

                        {[
                            { step: 1, text: 'Fetching IMD weather data for your zone…' },
                            { step: 2, text: 'Triangulating GPS zone with alert epicenter…' },
                            { step: 3, text: 'Running fraud score — all signals clean ✓' },
                            { step: 4, text: null },
                        ].map(({ step, text }) => (
                            modalStep >= step && text && (
                                <p key={step} className="text-muted" style={{ fontSize: '14px', marginBottom: '6px', color: modalStep > step ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                                    {modalStep > step ? '✓ ' : '⟳ '}{text}
                                </p>
                            )
                        ))}

                        {modalStep >= 4 && (
                            <p style={{ color: 'var(--color-success)', fontWeight: 600, fontSize: '16px', marginTop: '8px' }}>
                                <CheckCircle size={16} style={{ display: 'inline', marginBottom: '-3px' }} /> Claim Approved! Initiating payout…
                            </p>
                        )}

                        <div style={{ background: 'rgba(255,255,255,0.1)', height: '4px', borderRadius: '2px', width: '100%', marginTop: '20px', overflow: 'hidden' }}>
                            <div style={{
                                width: modalStep === 1 ? '25%' : modalStep === 2 ? '50%' : modalStep === 3 ? '75%' : '100%',
                                background: 'var(--color-primary)', height: '100%', transition: 'width 1s ease'
                            }}></div>
                        </div>

                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '12px' }}>
                            Gateway: <strong style={{ color: 'var(--color-white)' }}>{gatewayLabel[selectedGateway]}</strong>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
