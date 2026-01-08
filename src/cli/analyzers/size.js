/**
 * Size Analyzer
 * 
 * Analyzes content size for each field across all records.
 * Returns a ranked list of fields by total content size.
 */

import { BaseAnalyzer } from './base.js';

export class SizeAnalyzer extends BaseAnalyzer {
    get name() {
        return 'size';
    }

    get description() {
        return 'Analyze content size for each field (ranked by total size)';
    }

    async run(records, options = {}) {
        const topN = options.top || 10;
        const fieldStats = {};

        // Collect stats for each field
        for (const record of records) {
            for (const [field, value] of Object.entries(record)) {
                if (!fieldStats[field]) {
                    fieldStats[field] = {
                        field,
                        totalSize: 0,
                        filledCount: 0,
                        emptyCount: 0,
                        recordCount: 0,
                    };
                }

                const stats = fieldStats[field];
                stats.recordCount++;

                if (this.isEmpty(value)) {
                    stats.emptyCount++;
                } else {
                    stats.filledCount++;
                    stats.totalSize += this.getContentSize(value);
                }
            }
        }

        // Calculate derived stats and convert to array
        const results = Object.values(fieldStats).map(stats => ({
            ...stats,
            avgSize: stats.filledCount > 0 ? Math.round(stats.totalSize / stats.filledCount) : 0,
            fillRate: stats.recordCount > 0 ? Math.round((stats.filledCount / stats.recordCount) * 100) : 0,
        }));

        // Sort by total size descending
        results.sort((a, b) => b.totalSize - a.totalSize);

        // Return top N
        return {
            totalRecords: records.length,
            totalFields: results.length,
            topFields: results.slice(0, topN).map((r, i) => ({
                rank: i + 1,
                field: r.field,
                totalSize: this.formatNumber(r.totalSize),
                avgSize: this.formatNumber(r.avgSize),
                fillRate: r.fillRate + '%',
            })),
        };
    }
}

export default new SizeAnalyzer();
