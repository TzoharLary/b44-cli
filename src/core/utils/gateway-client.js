/**
 * Gateway Client for Base44 CLI
 * 
 * Makes direct REST API calls to the cliGateway function
 * using api_key authentication instead of the SDK.
 */

import chalk from 'chalk';

/**
 * Get gateway configuration from environment
 * @returns {{ gatewayUrl: string, apiKey: string } | null}
 */
export function getGatewayConfig() {
    const gatewayUrl = process.env.BASE44_GATEWAY_URL;
    const apiKey = process.env.BASE44_API_KEY;

    if (gatewayUrl && apiKey) {
        return { gatewayUrl, apiKey };
    }

    return null;
}

/**
 * Call a function through the cliGateway
 * 
 * @param {string} functionName - Name of the function to invoke
 * @param {Object} payload - Data to pass to the function
 * @param {Object} options - { useServiceRole: boolean }
 * @returns {Promise<Object>} The function response
 */
export async function callGateway(functionName, payload = {}, options = {}) {
    const { useServiceRole = false } = options;

    const config = getGatewayConfig();
    if (!config) {
        throw new Error([
            'Missing Gateway configuration!',
            '',
            'Add to your project .env file:',
            '  BASE44_GATEWAY_URL=https://your-app.base44.app/api/apps/{appId}/functions/cliGateway',
            '  BASE44_API_KEY=your-api-key',
            '',
            'Get these from: Base44 Dashboard > Functions > cliGateway > API Information'
        ].join('\n'));
    }

    const gatewayPayload = {
        module: 'functions',
        method: 'invoke',
        args: [functionName, payload],
        useServiceRole
    };

    try {
        const response = await fetch(config.gatewayUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api_key': config.apiKey
            },
            body: JSON.stringify(gatewayPayload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Gateway request failed: ${response.status} ${response.statusText} - ${errorText}`);
        }

        const result = await response.json();

        if (result.success === false) {
            throw new Error(result.error || 'Gateway call failed');
        }

        // The gateway returns { success: true, data: { ... } }
        // The inner data contains the actual function response
        const innerData = result.data?.data !== undefined ? result.data.data : result.data;
        return innerData;

    } catch (error) {
        throw error;
    }
}

/**
 * Call any SDK module/method through the cliGateway
 * 
 * @param {Object} params - Gateway parameters
 * @param {string} params.module - SDK module (entities, integrations, auth, etc.)
 * @param {string} params.method - Method to call
 * @param {string} [params.entity] - Entity name (for entities module)
 * @param {string} [params.package] - Package name (for integrations module)
 * @param {Array} [params.args] - Arguments to pass to the method
 * @param {boolean} [params.useServiceRole] - Use service role
 * @returns {Promise<Object>} The response
 */
export async function callGatewayRaw(params) {
    const config = getGatewayConfig();
    if (!config) {
        throw new Error([
            'Missing Gateway configuration!',
            '',
            'Add to your project .env file:',
            '  BASE44_GATEWAY_URL=https://your-app.base44.app/api/apps/{appId}/functions/cliGateway',
            '  BASE44_API_KEY=your-api-key'
        ].join('\n'));
    }

    if (process.env.DEBUG) {
        console.log(chalk.dim('[Gateway] URL:'), config.gatewayUrl);
        console.log(chalk.dim('[Gateway] Params:'), JSON.stringify(params, null, 2));
    }

    const response = await fetch(config.gatewayUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'api_key': config.apiKey
        },
        body: JSON.stringify(params)
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
        // Return the error structure for the caller to handle
        return { success: false, error: result.error || result.message || `HTTP ${response.status}`, details: result };
    }

    // Return full result with success flag for the caller to use
    return { success: true, data: result.data };
}
