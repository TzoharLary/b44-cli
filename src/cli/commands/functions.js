/**
 * Functions command for Base44 CLI
 * 
 * Invoke backend functions via SDK or Gateway
 */

import { callGatewayThin, buildFunctionsPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';
import { formatOutput } from '../utils/output.js';
import chalk from 'chalk';

/**
 * Invoke a function
 * @param {string} functionName - Name of the function to invoke
 * @param {Object} options - { data, dataFile, output, savePath, useGateway, useServiceRole }
 */
export async function invokeFunction(functionName, options) {
    const {
        data = null,
        dataFile = null,
        output = 'json',
        savePath = null,
        useServiceRole = false
    } = options;

    if (!functionName) {
        throw new Error('Function name is required');
    }

    // Parse data
    let payload = {};

    if (dataFile) {
        const fs = await import('fs');
        const fileContent = fs.readFileSync(dataFile, 'utf-8');
        payload = JSON.parse(fileContent);
    }

    if (data) {
        const parsed = typeof data === 'string' ? JSON.parse(data) : data;
        payload = { ...payload, ...parsed };
    }

    let result;

    // Use Gateway Thin Client
    console.log(chalk.dim(`Invoking via Gateway: ${functionName}...`));

    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing');

    const path = buildFunctionsPath(config.appId, functionName);

    // Functions use POST methods in the new Gateway REST API usually, or we invoke via specific path.
    // buildFunctionsPath returns /api/apps/{appId}/functions/{functionName}
    // This maps to the backend's function invocation route.
    const gatewayResult = await callGatewayThin({
        path,
        httpMethod: 'POST',
        body: payload
    });

    if (!gatewayResult.success) {
        throw new Error(gatewayResult.error || 'Gateway function invocation failed');
    }

    result = gatewayResult.data;

    console.log(chalk.green('✓ Function completed'));
    formatOutput(result, output, savePath);

    return result;
}
