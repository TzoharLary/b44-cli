/**
 * Pipeline Utility
 * Uses Gateway-only architecture (v3.2+)
 * 
 * Manages the flow of data: Source -> Transform -> (Target handled by caller)
 */

import { getGatewayDb } from '../../core/utils/gateway-client-thin.js';
import { createTransformer, transformRecords } from './transformer.js';

/**
 * Build pipeline configuration from CLI options
 */
export function buildPipelineConfig(options) {
    return {
        source: {
            entity: options.entity,
            limit: options.limit ? parseInt(options.limit, 10) : 0, // 0 = all
            batchSize: options.batchSize ? parseInt(options.batchSize, 10) : 100,
            filters: options.filters || [], // Not fully implemented in options parsing yet in pipe.js context?
        },
        transform: options.transform,
        hooks: {}, // Will be populated by caller
    };
}

/**
 * Run the pipeline via Gateway
 */
export async function runPipeline(config) {
    const startTime = Date.now();
    const { source, transform, hooks } = config;

    // Stats
    const stats = {
        processed: 0,
        transformed: 0,
        batchCount: 0,
        errors: [],
        durationMs: 0
    };

    try {
        // 1. Fetch Source Data
        let handler;

        if (config.sourceHandler) {
            handler = config.sourceHandler;
        } else if (config.db) {
            handler = config.db.entities[source.entity];
        } else {
            // Default to Gateway if no handler/db provided
            const db = getGatewayDb();
            handler = db.entities[source.entity];
        }

        // Determine fetch strategy
        // We use a simplified approach: fetch all (up to limit) then process.
        // A true pipeline would stream.

        let records = [];
        const limit = source.limit || 1000; // Default limit if 0/undefined to prevent overflow

        // TODO: Use filter if config.source.filters exists
        // simplified fetch:
        const result = await handler.list('-created_date', limit);
        if (Array.isArray(result)) {
            records = result;
        } else if (result.items) {
            records = result.items;
        } else {
            records = result.data || [];
        }

        stats.processed = records.length;

        // Hooks: onBatchStart (simulated 1 batch)
        if (hooks.onBatchStart) hooks.onBatchStart(1);

        // 2. Transform
        let transformedRecords = records;
        if (transform) {
            try {
                transformedRecords = transformRecords(records, transform);
                stats.transformed = transformedRecords.length;
            } catch (e) {
                stats.errors.push({ recordId: 'batch', error: e.message });
            }
        } else {
            stats.transformed = records.length;
        }

        // Hooks: onProgress
        if (hooks.onProgress) hooks.onProgress(records.length, records.length);
        if (hooks.onBatchEnd) hooks.onBatchEnd(1, records.length);

        stats.batchCount = 1;

        return {
            records: transformedRecords,
            stats: { ...stats, durationMs: Date.now() - startTime }
        };

    } catch (err) {
        throw err;
    }
}

/**
 * Preview pipeline (Dry Run helper)
 * Actually, runPipeline handles logic, this might be unused or for specific UI?
 * pipe.js uses it? No, pipe.js uses `previewWrite` from db-writer.
 * But checking exports... `previewPipeline` is imported in pipe.js.
 */
export function previewPipeline(config) {
    // Placeholder if needed.
    return {};
}

