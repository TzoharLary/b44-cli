/**
 * Create command for Base44 CLI
 * Uses Gateway-only architecture (v3.2+)
 */

import fs from 'fs';
import { getGatewayDb } from '../../core/utils/gateway-client-thin.js';
import chalk from 'chalk';

/**
 * Create entity records via Gateway
 */
export async function createEntity(entity, options) {
    const { data, dataFile } = options;

    // Parse data from options
    let payload = null;

    if (data) {
        try {
            payload = JSON.parse(data);
        } catch (err) {
            throw new Error(`Invalid JSON in --data: ${err.message}`);
        }
    }

    if (dataFile) {
        try {
            const fileContent = fs.readFileSync(dataFile, 'utf8');
            const fileData = JSON.parse(fileContent);

            if (payload === null) {
                payload = fileData;
            } else {
                // Merge logic
                if (Array.isArray(payload) && Array.isArray(fileData)) {
                    payload = [...payload, ...fileData];
                } else if (!Array.isArray(payload) && !Array.isArray(fileData)) {
                    payload = { ...payload, ...fileData };
                } else {
                    throw new Error('Cannot merge array and object data sources');
                }
            }
        } catch (err) {
            throw new Error(`Error reading --data-file: ${err.message}`);
        }
    }

    if (!payload || (Object.keys(payload).length === 0 && !Array.isArray(payload))) {
        throw new Error('No data provided. Use --data or --data-file.');
    }

    // Always use Gateway
    console.log(chalk.dim(`Creating via Gateway: ${entity}...`));

    const db = getGatewayDb();
    const handler = db.entities[entity];

    try {
        let result;
        if (Array.isArray(payload)) {
            console.log(`Creating ${payload.length} records...`);
            result = await handler.bulkCreate(payload);
            console.log(chalk.green(`✓ Bulk create successful`));
            console.log(`Created ${result.length} records.`);
            return result;
        } else {
            result = await handler.create(payload);
            console.log(chalk.green('✓ Created successfully:'));
            console.log(JSON.stringify(result, null, 2));
            return result;
        }
    } catch (err) {
        throw new Error(`Error creating record(s): ${err.message}`);
    }
}

