import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Zap, TrendingUp, MapPin } from 'lucide-react';

const ZONES = ['Andheri', 'Bandra', 'Powai', 'Worli'];

export default function Onboarding() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '', phone: '', city: 'Mumbai', platform: 'Zomato',
        zones: [], earnings: 4500, tier: 'Standard'
    });
    const [premiumData, setPremiumData] = useState(null);
    const [isCalculating, setIsCalculating] = useState(false);

    // Dynamic specific effect on Step 4
    useEffect(() => {
        if (step === 4) {
            calculatePremium();
        }
    }, [step, formData.tier, formData.earnings, formData.zones]);

    const calculatePremium = async () => {
        setIsCalculating(true);
        try {
            const BE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
            const res = await fetch(`${BE_URL}/api/premium/calculate`, {
                method: 'POST',
                headers:{ 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    zone: formData.zones[0] || 'Andheri',
                    city: formData.city,
                    tier: formData.tier,
                    earnings: formData.earnings
                })
            });
            const data = await res.json();
            setPremiumData(data);
        } catch (e) {
            // Dynamic mock based on inputs if backend is offline
            let base = formData.tier === 'Premium' ? 139 : formData.tier === 'Standard' ? 89 : 49;
            let risk = formData.zones.includes('Andheri') ? 15 : 5;
            setPremiumData({ 
                base_premium: base, 
                final_premium: base + risk, 
                breakdown: `Base ${base}. Zone Risk Adjust: +${risk}`, 
                risk_score: 25 + risk 
            });
        }
        setTimeout(() => setIsCalculating(false), 400); // Simulate network feel slightly for UX
    };

    const handleZoneToggle = (z) => {
        setFormData(prev => ({
            ...prev,
            zones: prev.zones.includes(z) ? prev.zones.filter(x => x !== z) : [...prev.zones, z]
        }));
    };

    const nextStep = () => setStep(s => s + 1);
    const finish = () => navigate('/dashboard');

    return (
        <div className="animate-fade-in" style={{paddingTop: '10px'}}>
            <div className="flex-between mb-2">
                <h2 style={{fontSize: '20px'}}>Setup Profile</h2>
                <div className="badge cyan">Step {step}/4</div>
            </div>

            <div className="card">
                {step === 1 && (
                    <div className="animate-slide-up">
                        <div className="flex-row mb-1"><Shield color="var(--color-primary)"/> <h3 style={{margin:0}}>Basic Info</h3></div>
                        <p className="text-sm text-muted mb-2">Let's create your protective shield.</p>
                        <div className="input-group">
                            <label>Full Name</label>
                            <input className="input-control" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} placeholder="Rahul Sharma" />
                        </div>
                        <div className="input-group">
                            <label>Phone Number</label>
                            <input className="input-control" value={formData.phone} onChange={e=>setFormData({...formData, phone: e.target.value})} placeholder="9876543210" />
                        </div>
                        <button className="btn" onClick={nextStep}>Continue</button>
                    </div>
                )}
                
                {step === 2 && (
                    <div className="animate-slide-up">
                        <div className="flex-row mb-1"><MapPin color="var(--color-primary)"/> <h3 style={{margin:0}}>Primary Zones</h3></div>
                        <p className="text-sm text-muted mb-2">Select your active zones in {formData.city}</p>
                        <div className="zone-map mt-2">
                            {ZONES.map(z => (
                                <button key={z} onClick={() => handleZoneToggle(z)} className={`zone-btn ${formData.zones.includes(z) ? 'active' : ''}`}>{z}</button>
                            ))}
                        </div>
                        <button className="btn mt-2" onClick={nextStep}>Continue</button>
                    </div>
                )}

                {step === 3 && (
                    <div className="animate-slide-up">
                        <div className="flex-row mb-1"><TrendingUp color="var(--color-primary)"/> <h3 style={{margin:0}}>Earnings Profile</h3></div>
                        <p className="text-sm text-muted mb-2">Used to calculate your income replacement.</p>
                        <div className="input-group">
                            <label>Average Weekly Earnings (₹)</label>
                            <input type="number" className="input-control" value={formData.earnings} onChange={e=>setFormData({...formData, earnings: e.target.value})} />
                        </div>
                        <input type="range" min="1000" max="15000" step="500" value={formData.earnings} onChange={e=>setFormData({...formData, earnings: e.target.value})} className="range-slider" />
                        <button className="btn mt-2" onClick={nextStep}>Continue</button>
                    </div>
                )}

                {step === 4 && (
                    <div className="animate-fade-in">
                        <div className="flex-row mb-1"><Zap color="var(--color-warning)"/> <h3 style={{margin:0}}>Dynamic Coverage</h3></div>
                        <p className="text-sm text-muted mb-2">Real-time risk algorithm applied.</p>
                        
                        <div className="input-group">
                            <label>Coverage Tier</label>
                            <select className="input-control" value={formData.tier} onChange={e=>setFormData({...formData, tier: e.target.value})}>
                                <option value="Basic">Basic (Covers up to ₹500)</option>
                                <option value="Standard">Standard (Covers up to ₹900)</option>
                                <option value="Premium">Premium (Covers up to ₹1500)</option>
                            </select>
                        </div>

                        <div className="card" style={{ 
                            background: isCalculating ? 'rgba(0,0,0,0.4)' : 'rgba(0, 229, 255, 0.05)', 
                            borderColor: 'var(--color-primary)',
                            boxShadow: 'inset 0 0 20px rgba(0, 229, 255, 0.1)',
                            transition: 'all 0.3s ease'
                        }}>
                            <div className="flex-between">
                                <span style={{fontWeight: 600}}>Weekly Premium</span>
                                {isCalculating ? (
                                    <h2 style={{opacity: 0.5}}>₹...</h2>
                                ) : (
                                    <h2 style={{color: 'var(--color-primary)', fontSize: '28px'}}>₹{premiumData?.final_premium}</h2>
                                )}
                            </div>
                            <p className="text-xs mt-1 text-muted">{premiumData?.breakdown}</p>
                            
                            <div className="mt-1 flex-row" style={{justifyContent: 'space-between'}}>
                                <span className="text-xs">Based on {formData.zones[0]} & ₹{formData.earnings}/wk</span>
                                {premiumData && <span className={`badge ${premiumData.risk_score > 50 ? 'red' : 'green'}`}>Risk Score: {premiumData.risk_score}/100</span>}
                            </div>
                        </div>

                        <button className="btn" onClick={finish}>Activate Shield</button>
                    </div>
                )}
            </div>
        </div>
    );
}
