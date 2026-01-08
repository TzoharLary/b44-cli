/**
 * Analyze command for query-db CLI
 * Uses Gateway-only architecture (v3.2+)
 * 
 * Runs pluggable analyzers on entity data.
 * Uses the query command internally to fetch data.
 */

import { getGatewayDb } from '../../core/utils/gateway-client-thin.js';
import { getAnalyzer, listAnalyzers } from '../analyzers/index.js';
import { formatOutput } from '../utils/output.js';

export async function runAnalyze(entity, analyzerName, options = {}) {
    // List available analyzers
    if (options.listAnalyzers) {
        console.log('Available Analyzers:');
        for (const analyzer of listAnalyzers()) {
            console.log('  ' + analyzer.name + ' - ' + analyzer.description);
        }
        return;
    }

    // Validate analyzer
    const analyzer = getAnalyzer(analyzerName);
    if (!analyzer) {
        throw new Error(`Unknown analyzer "${analyzerName}". Available: ${listAnalyzers().map(a => a.name).join(', ')}`);
    }

    // Get entity handler via Gateway
    const db = getGatewayDb();
    const handler = db.entities[entity];

    // Fetch all records (up to limit)
    const limit = options.limit || 500;
    console.log('Fetching up to ' + limit + ' records from ' + entity + '...');

    try {
        const rawRecords = await handler.list('-created_date', limit);

        let records = [];
        if (Array.isArray(rawRecords)) {
            records = rawRecords;
        } else if (rawRecords?.items) {
            records = rawRecords.items;
        } else if (rawRecords?.data) {
            records = rawRecords.data;
        }

        console.log('Fetched ' + records.length + ' records. Running ' + analyzer.name + ' analyzer...\n');

        // Run analyzer
        const result = await analyzer.run(records, options);

        // Output results
        formatOutput(result, options.output || 'json', options.savePath);

    } catch (err) {
        throw new Error(`Analyze failed: ${err.message}`);
    }
}

export { listAnalyzers };

