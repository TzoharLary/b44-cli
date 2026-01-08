/**
 * Delete command for Base44 CLI
 * Uses Gateway-only architecture (v3.2+)
 */

import { categorizeFilters } from '../../core/utils/filters.js';
import { getGatewayDb, callGatewayThin, buildEntityPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';
import chalk from 'chalk';

/**
 * Delete a single entity record via Gateway
 */
export async function deleteEntity(entity, recordId) {

    console.log(chalk.dim(`Deleting via Gateway: ${entity} ID: ${recordId}...`));

    try {
        const db = getGatewayDb();
        await db.entities[entity].delete(recordId);
        console.log(chalk.green('✓ Deleted successfully: ' + recordId));
        return true;
    } catch (err) {
        throw new Error(`Error deleting record: ${err.message}`);
    }
}

/**
 * Delete multiple entity records via Gateway
 */
export async function deleteManyEntities(entity, filters) {

    // Convert CLI filters to query object
    const { serverQuery, clientFilters } = categorizeFilters(filters);

    if (clientFilters.length > 0) {
        throw new Error(`Bulk delete only supports exact match filters (e.g. status:archived). Complex filters like ${clientFilters[0]} are not supported for safety.`);
    }

    if (Object.keys(serverQuery).length === 0) {
        throw new Error('No valid filters provided. To delete all records, please do so manually or provide a broad filter.');
    }

    // Use Gateway deleteMany via direct API call
    console.log(chalk.dim(`Bulk deleting via Gateway: ${entity}...`));

    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildEntityPath(entity, config.appId, { action: 'delete-many' });
    const result = await callGatewayThin({ path, httpMethod: 'POST', body: { q: serverQuery } });

    if (!result.success) {
        throw new Error(result.error || 'Gateway deleteMany failed');
    }

    console.log(chalk.green('✓ Bulk delete successful'));
    console.log(JSON.stringify(result.data, null, 2));
    return result.data;
}

