/**
 * Aggregation utilities for query-db CLI
 */

import { compareValues } from './filters.js';

export function runAggregation(records, aggType) {
    if (!aggType) return null;

    const parts = aggType.split(':');
    const op = parts[0];
    const field = parts[1];

    switch (op) {
        case 'count':
            return { count: records.length };

        case 'min':
            if (!field) return { error: 'min requires field name: min:fieldname' };
            const minVal = records.reduce((min, r) => {
                const v = r[field];
                if (v === null || v === undefined) return min;
                if (min === null) return v;
                return compareValues(v, min) < 0 ? v : min;
            }, null);
            return { min: minVal, field };

        case 'max':
            if (!field) return { error: 'max requires field name: max:fieldname' };
            const maxVal = records.reduce((max, r) => {
                const v = r[field];
                if (v === null || v === undefined) return max;
                if (max === null) return v;
                return compareValues(v, max) > 0 ? v : max;
            }, null);
            return { max: maxVal, field };

        default:
            return { error: 'Unknown aggregation: ' + op };
    }
}
