const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER || 'insurly',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'insurly',
  password: process.env.DB_PASS || 'password',
  port: 5432,
});

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

app.get('/health', (req, res) => {
    res.json({ status: 'Platform Active - Phase 3' });
});

// ─── PREMIUM CALCULATION ─────────────────────────────────────────────────────
app.post('/api/premium/calculate', async (req, res) => {
    try {
        const { zone, city, tier, earnings } = req.body;
        let base_premium = 0;
        if (tier === 'Basic') base_premium = 49;
        if (tier === 'Standard') base_premium = 89;
        if (tier === 'Premium') base_premium = 139;

        const mlRes = await axios.post(`${ML_SERVICE_URL}/calculate_risk`, {
            zone: zone || 'Andheri', city,
            earnings: parseInt(earnings) || 4000,
            tenure_months: 6
        });

        const riskAdjustment = mlRes.data.premium_adjustment;
        const finalPremium = base_premium + riskAdjustment;

        let breakdown = `Base Premium: ₹${base_premium}. `;
        if (riskAdjustment > 0) breakdown += `Higher disruption risk zone: +₹${riskAdjustment}.`;
        else if (riskAdjustment < 0) breakdown += `Safe history discount: -₹${Math.abs(riskAdjustment)}.`;
        else breakdown += `No risk adjustments required.`;

        res.json({ base_premium, risk_adjustment: riskAdjustment, final_premium: finalPremium, breakdown, risk_score: mlRes.data.risk_score });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ─── CLAIM SIMULATION ────────────────────────────────────────────────────────
app.post('/api/claims/simulate', async (req, res) => {
    try {
        const { event_type = 'Heavy Rain > 15mm/hr', claimed_lat = 19.1136, claimed_lng = 72.8697 } = req.body;
        const activeUsers = await pool.query('SELECT * FROM users');
        const simulatedClaims = [];

        for (const user of activeUsers.rows) {
            const fraudRes = await axios.post(`${ML_SERVICE_URL}/fraud_score`, {
                user_id: user.id,
                claimed_lat, claimed_lng,
                ip_lat: claimed_lat,
                ip_lng: claimed_lng,
                zone: user.zones[0] || 'Andheri',
                is_active_on_platform: false
            });

            const status = fraudRes.data.action === 'APPROVE' ? 'Approved'
                         : fraudRes.data.action === 'REVIEW' ? 'Flagged' : 'Rejected';

            const insertClaim = await pool.query(`
                INSERT INTO claims (user_id, disruption_type, claim_date, claimed_lat, claimed_lng, fraud_score, status, payout_amount)
                VALUES ($1, $2, NOW(), $3, $4, $5, $6, $7) RETURNING *
            `, [user.id, event_type, claimed_lat, claimed_lng, fraudRes.data.fraud_score, status, 900]);

            simulatedClaims.push(insertClaim.rows[0]);
        }

        res.json({ message: 'Simulation Complete', claims: simulatedClaims });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Simulation Failed' });
    }
});

// ─── PHASE 3: INSTANT PAYOUT (SIMULATED) ────────────────────────────────────
app.post('/api/payout/initiate', async (req, res) => {
    try {
        const { claim_id, user_upi, amount, gateway = 'razorpay' } = req.body;

        // Simulate gateway call (Razorpay/Stripe/UPI)
        const processingMs = Math.floor(Math.random() * 2000) + 1000;
        await new Promise(r => setTimeout(r, processingMs));

        const txnId = `pay_${gateway.slice(0,3)}_${Math.random().toString(36).slice(2, 11)}`;

        // Update claim status in DB
        if (claim_id) {
            await pool.query(
                `UPDATE claims SET status = 'Paid Out' WHERE id = $1`,
                [claim_id]
            );
        }

        res.json({
            success: true,
            txn_id: txnId,
            amount_paid: amount || 900,
            upi_handle: user_upi || 'worker@upi',
            gateway,
            processing_time_ms: processingMs,
            timestamp: new Date().toISOString(),
            message: `₹${amount || 900} transferred to ${user_upi || 'worker@upi'} via ${gateway}`
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Payout failed' });
    }
});

// ─── PHASE 3: ADVANCED FRAUD SIGNALS ────────────────────────────────────────
app.post('/api/fraud/analyze', async (req, res) => {
    try {
        const { user_id, claimed_lat, claimed_lng, ip_lat, ip_lng, zone, weather_claimed_mm, imd_actual_mm, claims_last_7_days } = req.body;

        const mlRes = await axios.post(`${ML_SERVICE_URL}/fraud_score`, {
            user_id, claimed_lat, claimed_lng, ip_lat, ip_lng, zone,
            is_active_on_platform: false
        });

        // Additional Phase 3 signals
        const weatherMismatch = imd_actual_mm !== undefined && weather_claimed_mm !== undefined
            ? Math.abs(weather_claimed_mm - imd_actual_mm) > 10
            : false;

        const velocityFlag = claims_last_7_days !== undefined ? claims_last_7_days > 3 : false;

        const signals = {
            gps_score: mlRes.data.fraud_score,
            gps_distance_km: mlRes.data.distance_km,
            weather_mismatch: weatherMismatch,
            weather_delta_mm: imd_actual_mm !== undefined ? Math.abs((weather_claimed_mm || 0) - imd_actual_mm) : null,
            velocity_flag: velocityFlag,
            claims_last_7_days: claims_last_7_days || 0,
            composite_score: Math.min(100, mlRes.data.fraud_score + (weatherMismatch ? 20 : 0) + (velocityFlag ? 15 : 0)),
            action: mlRes.data.action,
            reason: mlRes.data.reason
        };

        if (signals.composite_score >= 85) signals.action = 'REJECT';
        else if (signals.composite_score >= 50) signals.action = 'REVIEW';
        else signals.action = 'APPROVE';

        res.json(signals);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Fraud analysis failed' });
    }
});

// ─── PHASE 3: PREDICTIVE ANALYTICS ──────────────────────────────────────────
app.get('/api/admin/predictive', async (req, res) => {
    try {
        // In production: call IMD API + run ML model
        // Here: seeded mock data based on historical patterns
        const forecast = [
            { region: 'Kurnool AP', weather_risk: 'High', rain_probability: 78, likely_claims: 342, estimated_payout: 136800, currency: 'INR' },
            { region: 'Hyderabad', weather_risk: 'Medium', rain_probability: 51, likely_claims: 180, estimated_payout: 72000, currency: 'INR' },
            { region: 'Bengaluru', weather_risk: 'Medium', rain_probability: 44, likely_claims: 155, estimated_payout: 62000, currency: 'INR' },
            { region: 'Chennai', weather_risk: 'Low', rain_probability: 19, likely_claims: 48, estimated_payout: 19200, currency: 'INR' },
        ];

        const totalExposure = forecast.reduce((s, r) => s + r.estimated_payout, 0);

        res.json({
            forecast_week: 'Apr 17 – Apr 23, 2026',
            data_source: 'IMD 7-day + historical claim correlation',
            total_estimated_exposure: totalExposure,
            recommended_reserve: Math.ceil(totalExposure * 1.2),
            regions: forecast
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Predictive fetch failed' });
    }
});

// ─── ADMIN DASHBOARD ─────────────────────────────────────────────────────────
app.get('/api/admin/dashboard', async (req, res) => {
    try {
        const claims = await pool.query(`
            SELECT c.*, u.name as user_name
            FROM claims c
            JOIN users u ON c.user_id = u.id
            ORDER BY c.id DESC
        `);
        const totalPolicies = await pool.query(`SELECT COUNT(*) FROM policies WHERE is_active = true`);
        const totalLiabilityRes = await pool.query(`SELECT SUM(payout_amount) FROM claims WHERE status IN ('Approved','Paid Out')`);

        // Phase 3: loss ratio
        const premiumRes = await pool.query(`SELECT SUM(final_premium) FROM policies WHERE is_active = true`);
        const totalPremium = parseFloat(premiumRes.rows[0].sum) || 130000;
        const totalPayout = parseFloat(totalLiabilityRes.rows[0].sum) || 0;
        const lossRatio = totalPremium > 0 ? Math.round((totalPayout / totalPremium) * 100) : 0;

        res.json({
            total_active_policies: parseInt(totalPolicies.rows[0].count) || 0,
            total_payout_liability: totalLiabilityRes.rows[0].sum || 0,
            flags_raised: claims.rows.filter(c => c.status !== 'Approved' && c.status !== 'Paid Out').length,
            loss_ratio: lossRatio,
            claims: claims.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error fetching stats' });
    }
});

const PORT = 5000;
app.listen(PORT, () => { console.log(`Insurly Phase 3 Backend running on port ${PORT}`); });
