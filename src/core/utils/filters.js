/**
 * Filter utilities for query-db CLI
 */

export function parseFilter(filterStr) {
    const parts = filterStr.split(':');
    if (parts.length < 2) return null;

    const field = parts[0];
    const operator = parts[1];
    const value = parts.slice(2).join(':');

    return { field, operator, value };
}

export function evaluateFilter(record, parsed) {
    if (!parsed) return true;

    const { field, operator, value } = parsed;
    const recordValue = record[field];

    switch (operator) {
        case 'empty':
            return isEmpty(recordValue);

        case 'not_empty':
            return !isEmpty(recordValue);

        case 'contains':
            if (typeof recordValue !== 'string') return false;
            return recordValue.toLowerCase().includes(value.toLowerCase());

        case 'gt':
            return compareValues(recordValue, value) > 0;

        case 'lt':
            return compareValues(recordValue, value) < 0;

        case 'gte':
            return compareValues(recordValue, value) >= 0;

        case 'lte':
            return compareValues(recordValue, value) <= 0;

        default:
            return String(recordValue) === operator;
    }
}

export function compareValues(a, b) {
    if (a === null || a === undefined) return -1;
    if (b === null || b === undefined) return 1;

    const dateA = Date.parse(a);
    const dateB = Date.parse(b);
    if (!isNaN(dateA) && !isNaN(dateB)) {
        return dateA - dateB;
    }

    const numA = parseFloat(a);
    const numB = parseFloat(b);
    if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
    }

    return String(a).localeCompare(String(b));
}

export function applyFilters(records, filters, useOr = false) {
    if (!filters || filters.length === 0) return records;

    const parsedFilters = filters.map(parseFilter);

    return records.filter(record => {
        if (useOr) {
            return parsedFilters.some(pf => evaluateFilter(record, pf));
        } else {
            return parsedFilters.every(pf => evaluateFilter(record, pf));
        }
    });
}

export function isEmpty(val) {
    if (val === null || val === undefined) return true;
    if (typeof val === 'string') return val.trim() === '';
    if (Array.isArray(val)) return val.length === 0;
    return false;
}

export function selectFields(records, fields) {
    if (!fields || fields.length === 0) return records;

    return records.map(record => {
        const selected = {};
        for (const field of fields) {
            if (field in record) {
                selected[field] = record[field];
            }
        }
        return selected;
    });
}

/**
 * Categorizes filters into server-side (exact match) and client-side (complex).
 * 
 * @param {string[]} filters - Array of filter strings
 * @returns {Object} { serverQuery: Object, clientFilters: string[] }
 */
export function categorizeFilters(filters) {
    const serverQuery = {};
    const clientFilters = [];

    const SPECIAL_OPS = ['empty', 'not_empty', 'contains', 'gt', 'lt', 'gte', 'lte'];

    if (!filters || filters.length === 0) {
        return { serverQuery, clientFilters };
    }

    for (const filterStr of filters) {
        const parsed = parseFilter(filterStr);
        if (!parsed) continue;

        if (SPECIAL_OPS.includes(parsed.operator)) {
            // Complex operator -> Client side
            clientFilters.push(filterStr);
        } else {
            // Implicit equals -> Server side
            // In implicit mode, the 'operator' variable holds the target value
            serverQuery[parsed.field] = parsed.operator;
        }
    }

    return { serverQuery, clientFilters };
}
