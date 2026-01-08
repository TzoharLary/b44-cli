/**
 * Distinct Analyzer
 * 
 * Shows unique values in a specific field.
 * Useful for understanding what values exist in the data.
 * 
 * Usage: --analyze distinct --field import_status
 */

import { BaseAnalyzer } from './base.js';

export class DistinctAnalyzer extends BaseAnalyzer {
    get name() {
        return 'distinct';
    }

    get description() {
        return 'Show unique values for a field (requires --field)';
    }

    async run(records, options = {}) {
        const field = options.field;

        if (!field) {
            return { error: 'Missing required --field parameter. Usage: --analyze distinct --field fieldname' };
        }

        const valueCounts = {};
        let nullCount = 0;

        for (const record of records) {
            const value = record[field];

            if (value === null || value === undefined) {
                nullCount++;
                continue;
            }

            // Convert to string for counting
            const key = Array.isArray(value)
                ? JSON.stringify(value)
                : String(value);

            valueCounts[key] = (valueCounts[key] || 0) + 1;
        }

        // Convert to sorted array
        const values = Object.entries(valueCounts)
            .map(([value, count]) => ({ value, count }))
            .sort((a, b) => b.count - a.count);

        return {
            totalRecords: records.length,
            field,
            uniqueValues: values.length,
            nullCount,
            values: values.slice(0, 50), // Limit to 50
            truncated: values.length > 50
        };
    }
}

export default new DistinctAnalyzer();
