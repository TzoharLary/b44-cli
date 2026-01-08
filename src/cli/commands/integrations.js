/**
 * Integrations Command - Call integration endpoints via Gateway
 * 
 * Gateway is now default (v3.4.0+). No flags required.
 * 
 * @module cli/commands/integrations
 */

import fs from 'fs';
import chalk from 'chalk';
import { callGatewayThin, buildIntegrationsPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';
import { formatOutput } from '../utils/output.js';
import { spin, success, error } from '../ui/index.js';

/**
 * Invoke an integration endpoint
 * @param {string} packageName - Integration package name (e.g. "Gmail", "Core")
 * @param {string} endpointName - Endpoint name to invoke
 * @param {Object} options - Command options
 */
export async function invokeIntegration(packageName, endpointName, options) {
    const {
        data = null,
        dataFile = null,
        file = null,
        output = 'json',
        savePath = null,
        // InvokeLLM-specific flags
        internet = false,
        jsonSchema = null,
        fileUrls = null
    } = options;

    if (!packageName || !endpointName) {
        throw new Error('Package name and endpoint name are required');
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

    // Handle file argument (legacy: file_path)
    if (file) {
        payload.file_path = file;
    }

    // Handle InvokeLLM-specific flags
    if (internet) {
        payload.add_context_from_internet = true;
    }
    if (jsonSchema) {
        try {
            payload.response_json_schema = typeof jsonSchema === 'string'
                ? JSON.parse(jsonSchema)
                : jsonSchema;
        } catch (e) {
            throw new Error(`Invalid JSON schema: ${e.message}`);
        }
    }
    if (fileUrls) {
        payload.file_urls = fileUrls.split(',').map(url => url.trim());
    }

    // Gateway is now the default (v3.4.0)
    const config = getGatewayConfig();
    if (!config) {
        throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');
    }

    const path = buildIntegrationsPath(config.appId, packageName, endpointName);

    // Execute with spinner for visual feedback
    const result = await spin(`Invoking ${packageName}.${endpointName}...`, async () => {
        return await callGatewayThin({ path, httpMethod: 'POST', body: payload });
    });

    if (!result.success) {
        error(`Integration ${packageName}.${endpointName} failed`);
        throw new Error(result.error || `Gateway invocation of ${packageName}.${endpointName} failed`);
    }

    formatOutput(result.data, output, savePath);
    return result.data;
}

