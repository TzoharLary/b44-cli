/**
 * Schema Analyzer
 * 
 * Discovers the schema: field names, data types, sample values.
 */

import { BaseAnalyzer } from './base.js';

export class SchemaAnalyzer extends BaseAnalyzer {
    get name() {
        return 'schema';
    }

    get description() {
        return 'Discover entity schema (fields, types, samples)';
    }

    async run(records, options = {}) {
        const fieldInfo = {};

        for (const record of records) {
            for (const [field, value] of Object.entries(record)) {
                if (!fieldInfo[field]) {
                    fieldInfo[field] = {
                        field,
                        types: new Set(),
                    };
                }

                const info = fieldInfo[field];
                // Only collect non-null types. If value is null, we ignore type inference for this value.
                if (value !== null) {
                    const type = Array.isArray(value) ? 'array' : typeof value;
                    info.types.add(type);
                }
            }
        }

        const results = Object.values(fieldInfo).map(info => {
            const typesArray = Array.from(info.types);
            let displayType;

            if (typesArray.length === 0) {
                displayType = 'Unknown (All values are null)';
            } else {
                displayType = typesArray.join(' | ');
            }

            return {
                field: info.field,
                type: displayType
            };
        });

        // Sort alphabetically
        results.sort((a, b) => a.field.localeCompare(b.field));

        return {
            totalRecords: records.length,
            totalFields: results.length,
            schema: results,
        };
    }
}

export default new SchemaAnalyzer();
