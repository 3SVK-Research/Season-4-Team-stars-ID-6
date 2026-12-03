import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/index.js';

/**
 * Spatial Caching Service
 * Keys cached data by body and 0.05-degree lat/lon buckets (~1.5-3 km resolution)
 * Prevents redundant external queries and protects NASA API rate limits.
 */
export class CacheService {
  static inMemoryCache = new Map();

  /**
   * Rounds a coordinate to 0.05-degree spatial bucket
   */
  static getBucket(coord) {
    return Math.round(Number(coord) * 20) / 20;
  }

  static getCacheKey(body, latBucket, lonBucket, metricType) {
    return `${body.toLowerCase()}:${latBucket.toFixed(2)}:${lonBucket.toFixed(2)}:${metricType}`;
  }

  /**
   * Retrieves cached metric from L1 Memory or L2 Database
   */
  static async get(body, lat, lon, metricType) {
    const latBucket = this.getBucket(lat);
    const lonBucket = this.getBucket(lon);
    const memKey = this.getCacheKey(body, latBucket, lonBucket, metricType);

    // Check L1 In-Memory Cache
    if (this.inMemoryCache.has(memKey)) {
      return this.inMemoryCache.get(memKey);
    }

    // Check L2 Database Cache
    try {
      const query = `
        SELECT id, body, lat_bucket, lon_bucket, metric_type, value, provenance, source, fetched_at
        FROM data_cache
        WHERE body = $1 AND lat_bucket = $2 AND lon_bucket = $3 AND metric_type = $4
      `;
      const res = await db.query(query, [body.toLowerCase(), latBucket, lonBucket, metricType]);

      if (res.rows.length > 0) {
        const record = res.rows[0];
        const parsedValue = typeof record.value === 'string' ? JSON.parse(record.value) : record.value;
        const result = {
          ...record,
          value: parsedValue,
          cached: true,
        };
        // Populate L1 cache
        this.inMemoryCache.set(memKey, result);
        return result;
      }
    } catch (err) {
      console.warn(`[Cache] Lookup failed for ${memKey}:`, err.message);
    }

    return null;
  }

  /**
   * Stores a fetched or preprocessed metric in L1 Memory and L2 Database
   */
  static async set(body, lat, lon, metricType, value, provenance = 'measured', source = 'NASA') {
    const latBucket = this.getBucket(lat);
    const lonBucket = this.getBucket(lon);
    const memKey = this.getCacheKey(body, latBucket, lonBucket, metricType);
    const id = uuidv4();
    const serializedValue = JSON.stringify(value);

    const cacheEntry = {
      id,
      body: body.toLowerCase(),
      lat_bucket: latBucket,
      lon_bucket: lonBucket,
      metric_type: metricType,
      value,
      provenance,
      source,
      fetched_at: new Date().toISOString(),
    };

    // Store in L1 Memory Cache (capped at 500 items to prevent memory bloat)
    if (this.inMemoryCache.size > 500) {
      const firstKey = this.inMemoryCache.keys().next().value;
      this.inMemoryCache.delete(firstKey);
    }
    this.inMemoryCache.set(memKey, cacheEntry);

    // Persist to Database
    try {
      if (db.mode === 'postgres') {
        const query = `
          INSERT INTO data_cache (id, body, lat_bucket, lon_bucket, metric_type, value, provenance, source, fetched_at)
          VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, CURRENT_TIMESTAMP)
          ON CONFLICT (body, lat_bucket, lon_bucket, metric_type)
          DO UPDATE SET value = EXCLUDED.value, provenance = EXCLUDED.provenance, source = EXCLUDED.source, fetched_at = CURRENT_TIMESTAMP;
        `;
        await db.query(query, [id, body.toLowerCase(), latBucket, lonBucket, metricType, serializedValue, provenance, source]);
      } else {
        // SQLite upsert
        const query = `
          INSERT INTO data_cache (id, body, lat_bucket, lon_bucket, metric_type, value, provenance, source, fetched_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP)
          ON CONFLICT (body, lat_bucket, lon_bucket, metric_type)
          DO UPDATE SET value = excluded.value, provenance = excluded.provenance, source = excluded.source, fetched_at = CURRENT_TIMESTAMP;
        `;
        await db.query(query, [id, body.toLowerCase(), latBucket, lonBucket, metricType, serializedValue, provenance, source]);
      }
    } catch (err) {
      console.warn(`[Cache] Database persistence failed for ${memKey}:`, err.message);
    }

    return cacheEntry;
  }
}
