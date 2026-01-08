/**
 * Logs command for Base44 CLI
 * 
 * Provides access to appLogs endpoints using the SDK's built-in module.
 * Uses db.appLogs which is part of the @base44/sdk.
 */


import { formatOutput } from '../utils/output.js';
import chalk from 'chalk';

/**
 * ============================================================================
 * IMPORTANT: Logs commands are now supported via Gateway!
 * ============================================================================
 * 
 * The `fetchLogs` and `getStats` functions are marked as @internal in the SDK 
 * and do not work with local authentication tokens.
 * 
 * However, they work correctly when using the --gateway flag, which routes
 * the request through the cliGateway using the api_key context.
 * ============================================================================
 */

import { callGatewayRaw } from '../../core/utils/gateway-client.js';
// V2: Thin Proxy imports
import { callGatewayThin, buildLogsPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';


// fetchLogs - Supported via Gateway
export async function fetchLogs(options) {
    const { limit = 100, output = 'json', savePath = null } = options;

    console.log(chalk.dim(`Fetching up to ${limit} logs via Gateway...`));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildLogsPath(config.appId, { queryParams: { limit } });
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    if (!result.success) {
        throw new Error(result.error || 'Gateway fetchLogs failed');
    }

    console.log(chalk.green('✓ Logs fetched via Gateway'));
    formatOutput(result.data, output, savePath);
    return result.data;
}

// getStats - Supported via Gateway
export async function getStats(options) {
    const { output = 'json', savePath = null } = options;

    console.log(chalk.dim('Fetching app statistics via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildLogsPath(config.appId, { action: 'stats' });
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    if (!result.success) {
        throw new Error(result.error || 'Gateway getStats failed');
    }

    console.log(chalk.green('✓ Stats fetched via Gateway'));
    formatOutput(result.data, output, savePath);
    return result.data;
}

/**
 * Log user activity (page visit)
 * @param {string} pageName - Name of the page visited
 * @param {object} options - Options object
 * @param {boolean} options.useGateway - whether to use gateway
 */
// logUserActivity - Supported via Gateway
export async function logUserActivity(pageName, options = {}) {
    if (!pageName) {
        throw new Error('Page name is required');
    }

    console.log(chalk.dim(`Logging activity for page: ${pageName} via Gateway...`));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    // SDK uses: POST /app-logs/{appId}/log-user-in-app/{pageName}
    // Gateway thin expects /api prefix
    const path = `/api/app-logs/${config.appId}/log-user-in-app/${encodeURIComponent(pageName)}`;

    const result = await callGatewayThin({
        path,
        httpMethod: 'POST',
        body: null // SDK sends POST with no body
    });

    if (!result.success) {
        throw new Error(result.error || 'Gateway logUserActivity failed');
    }

    console.log(chalk.green(`✓ Logged activity for page: ${pageName} (Gateway)`));
    return;
}
