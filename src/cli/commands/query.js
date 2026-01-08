/**
 * Query command for query-db CLI
 * Uses Gateway-only architecture (v3.2+)
 */

import { applyFilters, selectFields, categorizeFilters } from '../../core/utils/filters.js';
import { formatOutput } from '../utils/output.js';
import { runAggregation } from '../../core/utils/aggregations.js';
// Gateway imports only
import { callGatewayThin, buildEntityPath, getGatewayConfig, getGatewayDb } from '../../core/utils/gateway-client-thin.js';
import chalk from 'chalk';
import { spin, success, error } from '../ui/index.js';


export const KNOWN_ENTITIES = [
    'Updates',
];

/**
 * List known entities via Gateway
 */
export async function listEntities() {
    const db = getGatewayDb();
    console.log('Known Entities:');
    for (const name of KNOWN_ENTITIES) {
        const handler = db.entities[name];
        try {
            const sample = await handler.list('-created_date', 1);
            const count = Array.isArray(sample) ? sample.length : (sample?.length || 0);
            console.log('  + ' + name + ' (accessible, sample: ' + (count > 0 ? 'has data' : 'empty') + ')');
        } catch (err) {
            console.log('  - ' + name + ' (error: ' + err.message + ')');
        }
    }
}

/**
 * Query entities via Gateway (default and only mode)
 */
export async function queryEntity(options) {
    const {
        entity,
        ids,
        filters,
        select,
        limit,
        skip,
        sort,
        countOnly,
        output,
        orLogic,
        savePath,
        agg,

    } = options;

    // Always use Gateway (Thin Proxy architecture)

    const config = getGatewayConfig();
    if (!config) {
        throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');
    }

    const { appId } = config;
    const db = getGatewayDb();
    const handler = db.entities[entity];
    if (!handler) {
        throw new Error(`Entity "${entity}" not found. Use --list-entities to see available entities.`);
    }

    // Single ID
    if (ids.length === 1) {
        try {
            const record = await handler.get(ids[0]);
            if (!record) {
                throw new Error(`Record with ID \"${ids[0]}\" not found.`);
            }
            const result = select ? selectFields([record], select)[0] : record;
            formatOutput(result, output, savePath);
            return;
        } catch (err) {
            throw new Error(`Error fetching ID "${ids[0]}": ${err.message}`);
        }
    }

    // Multiple IDs
    if (ids.length > 1) {
        const results = [];
        for (const id of ids) {
            try {
                const record = await handler.get(id);
                if (record) {
                    results.push(select ? selectFields([record], select)[0] : record);
                }
            } catch (err) {
                console.warn('Could not fetch ID ' + id + ': ' + err.message);
            }
        }
        formatOutput(results, output, savePath);
        return;
    }

    // List/Filter query - original SDK logic
    try {
        let rawRecords;
        let clientSideFilters = filters;

        if (filters.length > 0 && !orLogic) {
            const { serverQuery, clientFilters } = categorizeFilters(filters);

            if (Object.keys(serverQuery).length > 0) {
                const fetchLimit = clientFilters.length > 0 ? Math.min(limit * 5, 500) : limit;
                rawRecords = await handler.filter(serverQuery, sort, fetchLimit, skip, select);
                clientSideFilters = clientFilters;
            } else {
                const fetchLimit = filters.length > 0 ? Math.min(limit * 5, 500) : limit;
                rawRecords = await handler.list(sort, fetchLimit, skip, select);
            }
        } else {
            const fetchLimit = filters.length > 0 ? Math.min(limit * 5, 500) : limit;
            rawRecords = await handler.list(sort, fetchLimit, skip, select);
        }

        let records = [];
        if (Array.isArray(rawRecords)) {
            records = rawRecords;
        } else if (rawRecords?.items) {
            records = rawRecords.items;
        } else if (rawRecords?.data) {
            records = rawRecords.data;
        }

        let filtered = applyFilters(records, clientSideFilters, orLogic);
        filtered = filtered.slice(0, limit);

        if (agg) {
            const aggResult = runAggregation(filtered, agg);
            formatOutput(aggResult, output, savePath);
            return;
        }

        if (countOnly) {
            console.log('Count: ' + filtered.length);
            return;
        }

        formatOutput(filtered, output, savePath);
    } catch (err) {
        throw new Error(`Query failed: ${err.message}`);
    }

    console.log(chalk.green('✓ Query completed via Gateway'));
}
