/**
 * Database Writer Adapter
 * Uses Gateway-only architecture (v3.2+)
 * 
 * Handles writing records to the database (create/update) with batching.
 */

import { getGatewayDb } from '../../core/utils/gateway-client-thin.js';

/**
 * Preview write operation (Dry Run)
 */
export function previewWrite(targetEntity, records) {
    return {
        target: targetEntity,
        wouldWrite: records.length,
        fieldNames: records.length > 0 ? Object.keys(records[0]) : [],
        sampleRecords: records.slice(0, 3)
    };
}

/**
 * Write records to database via Gateway
 */
export async function writeRecords(targetEntity, records, options = {}) {
    const { action = 'create', keyField, onProgress } = options;

    let handler;
    if (options.handler) {
        handler = options.handler;
    } else if (options.db) {
        handler = options.db.entities[targetEntity];
    } else {
        const db = getGatewayDb();
        handler = db.entities[targetEntity];
    }

    const stats = {
        total: records.length,
        written: 0,
        updated: 0,
        skipped: 0,
        errors: [],
        durationMs: 0
    };

    const startTime = Date.now();

    for (let i = 0; i < records.length; i++) {
        const record = records[i];

        try {
            if (action === 'create') {
                await handler.create(record);
                stats.written++;
            } else if (action === 'update') {
                if (!keyField || !record[keyField]) {
                    throw new Error(`Update requires keyField "${keyField}" in record`);
                }
                const id = record[keyField];
                // remove id from data if present to avoid confusing update?
                const { [keyField]: _, ...data } = record;
                await handler.update(id, data);
                stats.updated++;
            }
        } catch (err) {
            stats.errors.push({ recordId: i, error: err.message });
        }

        if (onProgress) {
            onProgress(i + 1, records.length);
        }
    }

    stats.durationMs = Date.now() - startTime;
    return stats;
}

