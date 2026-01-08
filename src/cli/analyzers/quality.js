/**
 * Quality Analyzer
 * 
 * Analyzes data quality: fill rates, null counts, type consistency.
 */

import { BaseAnalyzer } from './base.js';

export class QualityAnalyzer extends BaseAnalyzer {
    get name() {
        return 'quality';
    }

    get description() {
        return 'Analyze data quality (fill rates, nulls, completeness)';
    }

    async run(records, options = {}) {
        const fieldStats = {};

        for (const record of records) {
            for (const [field, value] of Object.entries(record)) {
                if (!fieldStats[field]) {
                    fieldStats[field] = {
                        field,
                        nullCount: 0,
                        emptyCount: 0,
                        filledCount: 0,
                        types: new Set(),
                    };
                }

                const stats = fieldStats[field];

                if (value === null || value === undefined) {
                    stats.nullCount++;
                } else if (this.isEmpty(value)) {
                    stats.emptyCount++;
                } else {
                    stats.filledCount++;
                }

                stats.types.add(value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value);
            }
        }

        const totalRecords = records.length;
        const results = Object.values(fieldStats).map(stats => ({
            field: stats.field,
            filled: stats.filledCount,
            empty: stats.emptyCount,
            null: stats.nullCount,
            fillRate: totalRecords > 0 ? Math.round((stats.filledCount / totalRecords) * 100) : 0,
            types: Array.from(stats.types).join(', '),
        }));

        // Sort by fill rate ascending (worst first)
        results.sort((a, b) => a.fillRate - b.fillRate);

        return {
            totalRecords,
            totalFields: results.length,
            fields: results.map(r => ({
                ...r,
                fillRate: r.fillRate + '%',
            })),
        };
    }
}

export default new QualityAnalyzer();
