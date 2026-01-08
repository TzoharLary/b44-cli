/**
 * Transformer Utilities
 * 
 * Handles data transformation, field selection, renaming, and dropping.
 */

/**
 * Parse a transform spec string
 * Format: "field1,field2:rename2,!drop3"
 */
export function parseTransformSpec(spec) {
    if (!spec) return { select: null, rename: {}, drop: [] };

    const select = [];
    const rename = {};
    const drop = [];

    const parts = spec.split(',').map(p => p.trim()).filter(p => p);

    // Check if it's a "drop only" or "mixed" spec
    // If ANY field is positive selection (no !), then we are in select mode
    let hasSelect = false;
    for (const part of parts) {
        if (!part.startsWith('!') && part !== '*') {
            hasSelect = true;
        }
    }

    // Default: if "*" is present or NO fields are selected (only drops), select is null (all)
    // But if explicit fields are listed, select is specific.
    let isIncludeAll = parts.includes('*');

    for (const part of parts) {
        if (part === '*') continue;

        if (part.startsWith('!')) {
            drop.push(part.substring(1));
        } else {
            const [source, target] = part.split(':');
            select.push(source);
            if (target) {
                rename[source] = target;
            }
        }
    }

    // If we have explicit selects, we only select those.
    // If not (e.g. only drops), we select null (all)
    // Special case: "*,!drop" -> select null, drop [...]
    // "field1,!drop" -> select ['field1'], drop ['drop'] (which is redundant but ok)

    return {
        select: (hasSelect && !isIncludeAll) ? select : null,
        rename,
        drop
    };
}

/**
 * Transform a single record
 */
export function transformRecord(record, spec) {
    if (!spec) return { ...record };

    const { select, rename = {}, drop = [], defaults = {}, compute = {} } = spec;

    let result = {};

    // 1. Selection
    if (select) {
        for (const field of select) {
            if (record[field] !== undefined) {
                result[field] = record[field];
            }
        }
    } else {
        result = { ...record };
    }

    // 2. Renaming
    for (const [source, target] of Object.entries(rename)) {
        if (result[source] !== undefined) {
            result[target] = result[source];
            if (source !== target) {
                delete result[source];
            }
        }
    }

    // 3. Defaults for missing/null
    for (const [field, value] of Object.entries(defaults)) {
        if (result[field] === undefined || result[field] === null) {
            result[field] = value;
        }
    }

    // 4. Dropping
    if (drop) {
        for (const field of drop) {
            delete result[field];
        }
    }

    // 5. Compute
    for (const [field, fn] of Object.entries(compute)) {
        try {
            result[field] = fn(record);
        } catch (e) {
            result[field] = null;
        }
    }

    return result;
}

/**
 * Create a transformer function from a spec string
 */
export function createTransformer(specStr) {
    const spec = parseTransformSpec(specStr);
    return (record) => transformRecord(record, spec);
}

/**
 * Transform an array of records
 */
export function transformRecords(records, specOrString) {
    const spec = typeof specOrString === 'string'
        ? parseTransformSpec(specOrString)
        : specOrString;

    return records.map(r => transformRecord(r, spec));
}

/**
 * Validate transform spec against a sample record
 */
export function validateTransformSpec(sampleRecord, specString) {
    const { select, rename, drop } = parseTransformSpec(specString);
    const warnings = [];

    if (select) {
        for (const field of select) {
            if (sampleRecord[field] === undefined) {
                warnings.push(`Field "${field}" not found in sample record`);
            }
        }
    }

    for (const source of Object.keys(rename)) {
        if (sampleRecord[source] === undefined && (!select || select.includes(source))) {
            warnings.push(`Field "${source}" (renamed to ${rename[source]}) not found in sample record`);
        }
    }

    for (const field of drop) {
        if (sampleRecord[field] === undefined) {
            warnings.push(`Field "${field}" (dropped) not found in sample record`);
        }
    }

    return {
        valid: warnings.length === 0,
        warnings
    };
}
