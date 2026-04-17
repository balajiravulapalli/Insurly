CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    phone VARCHAR(20),
    city VARCHAR(50),
    platform VARCHAR(50),
    zones TEXT[],
    avg_weekly_earnings INTEGER,
    risk_score INTEGER DEFAULT 0
);

CREATE TABLE policies (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    tier VARCHAR(20),
    base_premium NUMERIC,
    risk_adjustment NUMERIC,
    final_premium NUMERIC,
    coverage_amount NUMERIC,
    start_date DATE,
    end_date DATE,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE claims (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    disruption_type VARCHAR(50),
    claim_date DATE,
    claimed_lat NUMERIC,
    claimed_lng NUMERIC,
    fraud_score INTEGER,
    status VARCHAR(50),
    payout_amount NUMERIC
);

-- Seed some mock data
INSERT INTO users (name, phone, city, platform, zones, avg_weekly_earnings, risk_score)
VALUES ('Rahul Sharma', '9876543210', 'Mumbai', 'Zomato', ARRAY['Andheri', 'Bandra'], 4500, 15);
