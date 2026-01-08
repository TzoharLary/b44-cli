/**
 * Connectors command for Base44 CLI
 * 
 * Updated to use Gateway for token retrieval.
 */

import { formatOutput } from '../utils/output.js';
import { getGatewayConfig, buildConnectorsPath, callGatewayThin } from '../../core/utils/gateway-client-thin.js';
import chalk from 'chalk';

/**
 * Get access token for an integration type
 * @param {string} integrationType - Type of integration (e.g. "google", "slack")
 * @param {Object} options - { output }
 */
export async function getConnectorToken(integrationType, options) {
    const { output = 'json' } = options;

    if (!integrationType) {
        throw new Error('Integration type is required');
    }

    const config = getGatewayConfig();
    if (!config) {
        throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');
    }

    console.log(chalk.dim(`Getting token for: ${integrationType}...`));

    // Assume path format based on standard Base44 API patterns
    const path = buildConnectorsPath(config.appId, integrationType);

    try {
        const result = await callGatewayThin({ path, httpMethod: 'GET' });

        if (!result.success) {
            throw new Error(result.error || 'Failed to retrieve connector token via Gateway');
        }

        const token = result.data;

        console.log(chalk.green('✓ Token retrieved'));

        if (output === 'json') {
            formatOutput({ integration: integrationType, access_token: token }, output, null);
        } else {
            console.log(token);
        }

        return token;

    } catch (err) {
        throw new Error(`Connector failed: ${err.message}`);
    }
}

