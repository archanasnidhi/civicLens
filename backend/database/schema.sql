-- ============================================
-- CivicLens Complete Database Schema
-- Run this file once to create all tables
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABLE 1: USERS
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(15) UNIQUE NOT NULL,
    name VARCHAR(100),
    city VARCHAR(100) DEFAULT 'Bengaluru',
    total_reports_filed INTEGER DEFAULT 0,
    firebase_uid VARCHAR(200),
    is_admin BOOLEAN DEFAULT FALSE,
    department_id UUID,
    joined_date TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE 2: MUNICIPALITIES
-- ============================================
CREATE TABLE IF NOT EXISTS municipalities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    city VARCHAR(100) DEFAULT 'Bengaluru',
    twitter_handle VARCHAR(100),
    average_resolution_time FLOAT DEFAULT 0,
    total_reports INTEGER DEFAULT 0,
    resolved_count INTEGER DEFAULT 0,
    pending_count INTEGER DEFAULT 0,
    leaderboard_rank INTEGER DEFAULT 0,
    leaderboard_score FLOAT DEFAULT 0,
    last_calculated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE 3: DEPARTMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    municipality_id UUID REFERENCES municipalities(id),
    responsible_for TEXT[],
    contact_email VARCHAR(200),
    twitter_handle VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE 4: CLUSTERS
-- ============================================
CREATE TABLE IF NOT EXISTS clusters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    location_lat FLOAT NOT NULL,
    location_lng FLOAT NOT NULL,
    radius_meters FLOAT DEFAULT 50,
    report_count INTEGER DEFAULT 1,
    issue_type VARCHAR(100),
    highest_severity FLOAT DEFAULT 0,
    first_reported_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE 5: REPORTS
-- ============================================
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    photo_url TEXT,
    gps_latitude FLOAT NOT NULL,
    gps_longitude FLOAT NOT NULL,
    address TEXT,
    issue_type VARCHAR(100),
    severity_score FLOAT DEFAULT 0,
    danger_score FLOAT DEFAULT 0,
    department_id UUID REFERENCES departments(id),
    municipality_id UUID REFERENCES municipalities(id),
    status VARCHAR(50) DEFAULT 'Filed',
    deadline TIMESTAMP,
    escalation_level INTEGER DEFAULT 0,
    cluster_id UUID REFERENCES clusters(id),
    upvote_count INTEGER DEFAULT 0,
    pressure_score FLOAT DEFAULT 0,
    ai_confidence FLOAT DEFAULT 0,
    description TEXT,
    weather_condition VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TABLE 6: STATUS HISTORY
-- ============================================
CREATE TABLE IF NOT EXISTS status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    old_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by UUID REFERENCES users(id),
    changed_at TIMESTAMP DEFAULT NOW(),
    notes TEXT
);

-- ============================================
-- TABLE 7: ESCALATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS escalations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    escalated_at TIMESTAMP DEFAULT NOW(),
    escalated_to UUID REFERENCES users(id),
    reason TEXT,
    resolved_after_escalation BOOLEAN DEFAULT FALSE
);

-- ============================================
-- TABLE 8: ANALYTICS EVENTS
-- ============================================
CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(100) NOT NULL,
    user_id UUID REFERENCES users(id),
    report_id UUID REFERENCES reports(id),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_location ON reports(gps_latitude, gps_longitude);
CREATE INDEX IF NOT EXISTS idx_reports_created ON reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_issue_type ON reports(issue_type);
CREATE INDEX IF NOT EXISTS idx_reports_department ON reports(department_id);
CREATE INDEX IF NOT EXISTS idx_status_history_report ON status_history(report_id);
CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type);

-- ============================================
-- SEED DATA: MUNICIPALITIES
-- ============================================
INSERT INTO municipalities (id, name, city, twitter_handle, average_resolution_time, total_reports, resolved_count, pending_count, leaderboard_rank, leaderboard_score) VALUES
    ('11111111-1111-1111-1111-111111111101', 'Koramangala BBMP', 'Bengaluru', '@KoramangalaBBMP', 1.8, 102, 98, 4, 1, 97.0),
    ('11111111-1111-1111-1111-111111111102', 'Indiranagar PWD', 'Bengaluru', '@IndiranagarPWD', 2.3, 152, 145, 7, 2, 94.0),
    ('11111111-1111-1111-1111-111111111103', 'HSR Layout Civic', 'Bengaluru', '@HSRCivic', 3.1, 96, 89, 7, 3, 91.0),
    ('11111111-1111-1111-1111-111111111104', 'Jayanagar BBMP', 'Bengaluru', '@JayanagarBBMP', 4.5, 78, 67, 11, 4, 85.0),
    ('11111111-1111-1111-1111-111111111105', 'Malleshwaram PWD', 'Bengaluru', '@MalleshwaramPWD', 5.8, 70, 54, 16, 5, 78.0),
    ('11111111-1111-1111-1111-111111111106', 'Whitefield BBMP', 'Bengaluru', '@WhitefieldBBMP', 47.2, 48, 6, 42, 10, 9.0)
ON CONFLICT DO NOTHING;

-- ============================================
-- SEED DATA: DEPARTMENTS
-- ============================================
INSERT INTO departments (id, name, municipality_id, responsible_for, contact_email, twitter_handle) VALUES
    ('22222222-2222-2222-2222-222222222201', 'PWD — Public Works', '11111111-1111-1111-1111-111111111101', ARRAY['Pothole', 'Damaged Road', 'Broken Footpath'], 'pwd@bbmp.gov.in', '@BBMP_PWD'),
    ('22222222-2222-2222-2222-222222222202', 'BESCOM — Electrical', '11111111-1111-1111-1111-111111111101', ARRAY['Broken Streetlight', 'Electrical Hazard'], 'bescom@karnataka.gov.in', '@BESCOM_Official'),
    ('22222222-2222-2222-2222-222222222203', 'BBMP Sanitation', '11111111-1111-1111-1111-111111111101', ARRAY['Garbage Dumping', 'Open Drain', 'Waterlogging'], 'sanitation@bbmp.gov.in', '@BBMP_Sanitation'),
    ('22222222-2222-2222-2222-222222222204', 'Traffic Police', '11111111-1111-1111-1111-111111111101', ARRAY['Damaged Signboard', 'Traffic Signal'], 'traffic@blrcitypolice.gov.in', '@BlrCityPolice')
ON CONFLICT DO NOTHING;

-- ============================================
-- SEED DATA: DEMO REPORTS
-- ============================================
INSERT INTO reports (photo_url, gps_latitude, gps_longitude, address, issue_type, severity_score, danger_score, department_id, municipality_id, status, upvote_count, pressure_score, ai_confidence, description) VALUES
    ('https://res.cloudinary.com/demo/image/upload/sample.jpg', 12.9716, 77.5946, 'MG Road, near HDFC Bank, Bengaluru', 'Pothole', 9.0, 8.4, '22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'In Progress', 34, 88.0, 94.0, 'Large pothole near traffic signal'),
    ('https://res.cloudinary.com/demo/image/upload/sample.jpg', 12.9780, 77.6040, 'Indiranagar 100ft Road, Bengaluru', 'Broken Streetlight', 6.0, 5.8, '22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111102', 'Acknowledged', 18, 54.0, 91.0, 'Streetlight broken for 3 days'),
    ('https://res.cloudinary.com/demo/image/upload/sample.jpg', 12.9650, 77.5900, 'Residency Road Junction, Bengaluru', 'Open Manhole', 10.0, 9.8, '22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111103', 'Escalated', 62, 96.0, 97.0, 'Open manhole with no cover, very dangerous'),
    ('https://res.cloudinary.com/demo/image/upload/sample.jpg', 12.9820, 77.5800, 'Malleshwaram 8th Cross, Bengaluru', 'Garbage Dumping', 4.0, 3.5, '22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111105', 'Resolved', 9, 15.0, 88.0, 'Illegal garbage dump'),
    ('https://res.cloudinary.com/demo/image/upload/sample.jpg', 12.9600, 77.6100, 'Koramangala 6th Block, Bengaluru', 'Waterlogging', 8.0, 7.6, '22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101', 'Filed', 41, 72.0, 89.0, 'Severe waterlogging blocking road');

COMMIT;