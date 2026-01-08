/**
 * Update command for Base44 CLI
 * Uses Gateway-only architecture (v3.2+)
 */

import fs from 'fs';
import { getGatewayDb } from '../../core/utils/gateway-client-thin.js';
import chalk from 'chalk';

/**
 * Update entity records via Gateway
 */
export async function runUpdate(entity, options) {
    const {
        id,
        data,
        dataFile,
        rawFile,
        rawField,
        convertMd
    } = options;

    if (!id) {
        return { error: 'Missing required argument: --id' };
    }

    // Parse data from options
    let payload = {};

    if (data) {
        try {
            payload = JSON.parse(data);
        } catch (e) {
            return { error: `Invalid JSON in --data: ${e.message}` };
        }
    }

    if (dataFile) {
        try {
            const fileContent = fs.readFileSync(dataFile, 'utf8');
            const fileData = JSON.parse(fileContent);
            payload = { ...payload, ...fileData };
        } catch (e) {
            return { error: `Failed to read data file: ${e.message}` };
        }
    } else if (rawFile && rawField) {
        try {
            let content = fs.readFileSync(rawFile, 'utf8');

            if (convertMd) {
                const { marked } = await import('marked');
                content = await marked.parse(content);
                console.log(`Converted MD to HTML (${content.length} chars)`);
            }

            payload[rawField] = content;
        } catch (e) {
            return { error: `Failed to read raw file: ${e.message}` };
        }
    }

    if (Object.keys(payload).length === 0) {
        return { error: 'No data provided to update. Use --data or --data-file' };
    }

    // Always use Gateway
    console.log(chalk.dim(`Updating via Gateway: ${entity} ID: ${id}...`));

    try {
        const db = getGatewayDb();
        const result = await db.entities[entity].update(id, payload);

        console.log(chalk.green('✓ Updated successfully'));
        return { success: true, message: 'Updated successfully', id: result?.id || id };
    } catch (err) {
        return { error: `Update failed: ${err.message}` };
    }
}

