/**
 * Length Analyzer
 * 
 * Analyzes content length for a specific field.
 * Finds records with short/long content, useful for data quality checks.
 * 
 * Usage: --analyze length --field original_content --threshold 100
 */

import { BaseAnalyzer } from './base.js';

export class LengthAnalyzer extends BaseAnalyzer {
    get name() {
        return 'length';
    }

    get description() {
        return 'Find records by field content length (requires --field and --threshold)';
    }

    async run(records, options = {}) {
        const field = options.field;
        const threshold = options.threshold || 100;
        const mode = options.mode || 'lt'; // lt = less than, gt = greater than

        if (!field) {
            return { error: 'Missing required --field parameter. Usage: --analyze length --field fieldname --threshold 100' };
        }

        const results = {
            totalRecords: records.length,
            field,
            threshold,
            mode,
            matchingCount: 0,
            matchingRecords: [],
            stats: {
                min: Infinity,
                max: 0,
                avg: 0,
                total: 0,
                nullCount: 0,
                emptyCount: 0,
            }
        };

        let totalLength = 0;
        let validCount = 0;

        for (const record of records) {
            const value = record[field];

            if (value === null || value === undefined) {
                results.stats.nullCount++;
                continue;
            }

            const length = this.getContentSize(value);

            if (length === 0) {
                results.stats.emptyCount++;
            }

            // Track stats
            if (length < results.stats.min) results.stats.min = length;
            if (length > results.stats.max) results.stats.max = length;
            totalLength += length;
            validCount++;

            // Check against threshold
            const matches = mode === 'lt' ? length < threshold : length > threshold;
            if (matches) {
                results.matchingCount++;
                results.matchingRecords.push({
                    id: record.id,
                    length,
                    preview: typeof value === 'string'
                        ? value.substring(0, 50) + (value.length > 50 ? '...' : '')
                        : `[${typeof value}]`
                });
            }
        }

        results.stats.avg = validCount > 0 ? Math.round(totalLength / validCount) : 0;
        results.stats.total = totalLength;
        results.stats.min = results.stats.min === Infinity ? 0 : results.stats.min;

        // Sort matching records by length
        if (mode === 'gt') {
            results.matchingRecords.sort((a, b) => b.length - a.length);
        } else {
            results.matchingRecords.sort((a, b) => a.length - b.length);
        }

        // Limit output to top 50
        if (results.matchingRecords.length > 50) {
            results.matchingRecords = results.matchingRecords.slice(0, 50);
            results.truncated = true;
        }

        return results;
    }
}

export default new LengthAnalyzer();
