-- NASA Explorer — PostgreSQL Schema Definition
-- Creates tables for users, email verification, refresh tokens, saved locations, spatial data cache, and habitability scores

-- Enable UUID extension if available
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Email Verification Tokens
CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL,
        used BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Refresh Tokens (stored as SHA-256 hash for high security)
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP
    WITH
        TIME ZONE NOT NULL,
        revoked BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Saved User Planetary Locations (Bookmarks)
CREATE TABLE IF NOT EXISTS saved_locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    body VARCHAR(50) NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lon DOUBLE PRECISION NOT NULL,
    label VARCHAR(100),
    created_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Spatial Data Cache (Grid-bucketed by 0.05 degrees to conserve NASA API rate limits)
CREATE TABLE IF NOT EXISTS data_cache (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    body VARCHAR(50) NOT NULL,
    lat_bucket NUMERIC(6, 2) NOT NULL,
    lon_bucket NUMERIC(6, 2) NOT NULL,
    metric_type VARCHAR(50) NOT NULL,
    value JSONB NOT NULL,
    provenance VARCHAR(50) NOT NULL, -- 'measured' | 'modeled'
    source VARCHAR(100) NOT NULL,
    fetched_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unq_cache_key UNIQUE (
            body,
            lat_bucket,
            lon_bucket,
            metric_type
        )
);

-- Habitability Scores & Sub-Sector Breakdown
CREATE TABLE IF NOT EXISTS habitability_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4 (),
    body VARCHAR(50) NOT NULL,
    lat DOUBLE PRECISION NOT NULL,
    lon DOUBLE PRECISION NOT NULL,
    score NUMERIC(5, 2) NOT NULL,
    breakdown_json JSONB NOT NULL,
    computed_at TIMESTAMP
    WITH
        TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Optimized Performance Indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);

CREATE INDEX IF NOT EXISTS idx_verification_tokens ON email_verification_tokens (token);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE INDEX IF NOT EXISTS idx_cache_lookup ON data_cache (body, lat_bucket, lon_bucket);

CREATE INDEX IF NOT EXISTS idx_saved_locations_user ON saved_locations (user_id);