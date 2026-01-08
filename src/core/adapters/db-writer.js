/**
 * DB Write Adapter
 * 
 * Handles writing records to a target entity.
 * This is SEPARATE from the pipeline - called only when needed.
 */

import { db } from '../sdk.js';

/**
 * Write records to a target entity.
 * 
 * @param {string} entityName - Target entity name
 * @param {Object[]} records - Records to write
 * @param {Object} options - Write options
 * @param {string} options.action - Write action: 'create' (default), 'upsert'
 * @param {string} options.keyField - Field to match records for upsert (e.g., 'updateId')
 * @param {boolean} options.skipNonNull - Don't overwrite non-null fields in target (for upsert)
 * @param {Function} options.onRecord - Called after each record (index, result|error)
 * @param {Function} options.onProgress - Called with (written, total)
 * @returns {Promise<Object>} Write results
 */
export async function writeRecords(entityName, records, options = {}) {
    const {
        action = 'create',
        keyField = null,
        skipNonNull = false,
        onRecord = null,
        onProgress = null,
    } = options;

    // Validate entity
    const handler = db.entities[entityName];
    if (!handler) {
        throw new Error(`Entity "${entityName}" not found`);
    }

    // For upsert: build a lookup map of existing records by keyField
    let existingByKey = new Map();
    if (action === 'upsert') {
        if (!keyField) {
            throw new Error('upsert action requires --target-key-field');
        }
        // Fetch all existing records from target
        const existing = await handler.list('-created_date', 500);
        for (const rec of existing) {
            if (rec[keyField]) {
                existingByKey.set(rec[keyField], rec);
            }
        }
    }

    // Results tracking
    const results = {
        entity: entityName,
        action,
        total: records.length,
        written: 0,
        updated: 0,
        skipped: 0,
        errors: [],
        startTime: Date.now(),
        endTime: null,
    };

    // Write each record
    for (let i = 0; i < records.length; i++) {
        const record = records[i];

        try {
            let result;
            if (action === 'create') {
                result = await handler.create(record);
                results.written++;
            } else if (action === 'upsert') {
                const keyValue = record[keyField];
                const existingRecord = existingByKey.get(keyValue);

                if (existingRecord) {
                    // Update existing record
                    const updateData = {};
                    let hasChanges = false;

                    for (const [field, value] of Object.entries(record)) {
                        if (field === keyField || field === 'id') continue; // Skip key and id fields

                        if (skipNonNull) {
                            // Only update if target field is null/undefined/empty
                            const existingValue = existingRecord[field];
                            const isEmpty = existingValue === null || existingValue === undefined || existingValue === '';
                            if (isEmpty && value !== null && value !== undefined && value !== '') {
                                updateData[field] = value;
                                hasChanges = true;
                            }
                        } else {
                            // Always update
                            if (value !== undefined) {
                                updateData[field] = value;
                                hasChanges = true;
                            }
                        }
                    }

                    if (hasChanges) {
                        result = await handler.update(existingRecord.id, updateData);
                        results.updated++;
                    } else {
                        results.skipped++;
                    }
                } else {
                    // Create new record
                    result = await handler.create(record);
                    results.written++;
                }
            }

            if (onRecord) {
                onRecord(i, { success: true, result });
            }
        } catch (err) {
            results.errors.push({
                index: i,
                recordId: record.id || record[keyField],
                error: err.message,
            });

            if (onRecord) {
                onRecord(i, { success: false, error: err.message });
            }
        }

        if (onProgress) {
            onProgress(results.written + results.updated + results.skipped + results.errors.length, records.length);
        }
    }

    results.endTime = Date.now();
    results.durationMs = results.endTime - results.startTime;

    return results;
}

/**
 * Preview what would be written (dry-run helper).
 * Returns summary without writing anything.
 * 
 * @param {string} entityName - Target entity name
 * @param {Object[]} records - Records that would be written
 * @returns {Object} Preview summary
 */
export function previewWrite(entityName, records) {
    // Validate entity exists
    const handler = db.entities[entityName];
    if (!handler) {
        throw new Error(`Entity "${entityName}" not found`);
    }

    // Collect field names
    const fieldNames = records.length > 0
        ? Object.keys(records[0])
        : [];

    // Sample records
    const sampleRecords = records.slice(0, 5);

    return {
        target: entityName,
        wouldWrite: records.length,
        fieldNames,
        sampleRecords,
    };
}
