/**
 * Gateway Client Thin - For Thin Proxy Architecture
 * 
 * This client is designed to work with cliGatewayThin.ts.
 * Instead of sending { module, method, args }, it sends { path, httpMethod, body }.
 * The CLI builds the full API path and this just forwards it.
 */

import chalk from 'chalk';

/**
 * Get gateway configuration from environment
 * Uses V2 URL if available, falls back to standard URL
 */
export function getGatewayConfig() {
    const gatewayUrl = process.env.BASE44_GATEWAY_URL;
    const apiKey = process.env.BASE44_API_KEY;
    const appId = process.env.BASE44_APP_ID;

    if (gatewayUrl && apiKey && appId) {
        return { gatewayUrl, apiKey, appId };
    }

    return null;
}

/**
 * Call the Thin Proxy Gateway
 * 
 * @param {Object} params
 * @param {string} params.path - Full API path (e.g., "/api/apps/{appId}/entities/Updates")
 * @param {string} params.httpMethod - HTTP method (GET, POST, PATCH, DELETE)
 * @param {Object|null} params.body - Request body (for POST/PATCH)
 * @returns {Promise<{ success: boolean, data?: any, error?: string }>}
 */
export async function callGatewayThin({ path, httpMethod = 'GET', body = null }) {
    const config = getGatewayConfig();
    if (!config) {
        throw new Error([
            'Missing Gateway V2 configuration!',
            '',
            'Add to your project .env file:',
            '  BASE44_GATEWAY_URL_V2=https://your-app.base44.app/api/apps/{appId}/functions/cliGatewayThin',
            '  BASE44_API_KEY=your-api-key',
            '  BASE44_APP_ID=your-app-id'
        ].join('\n'));
    }

    if (process.env.DEBUG) {
        console.log(chalk.dim('[GatewayThin] URL:'), config.gatewayUrl);
        console.log(chalk.dim('[GatewayThin] Path:'), path);
        console.log(chalk.dim('[GatewayThin] Method:'), httpMethod);
        if (body) console.log(chalk.dim('[GatewayThin] Body:'), JSON.stringify(body, null, 2));
    }

    const response = await fetch(config.gatewayUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'api_key': config.apiKey
        },
        body: JSON.stringify({ path, httpMethod, body })
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
        return {
            success: false,
            error: result.error || result.message || `HTTP ${response.status}`,
            details: result
        };
    }

    return { success: true, data: result.data };
}

/**
 * Helper to build entity API path
 * @param {string} entityName 
 * @param {string} appId 
 * @param {Object} options - { id, action, queryParams }
 */
export function buildEntityPath(entityName, appId, options = {}) {
    const { id, action, queryParams = {} } = options;

    let path = `/api/apps/${appId}/entities/${entityName}`;

    if (id) path += `/${id}`;
    if (action) path += `/${action}`;

    const qs = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            qs.set(key, String(value));
        }
    });

    const queryString = qs.toString();
    if (queryString) path += '?' + queryString;

    return path;
}

/**
 * Helper to build agents API path
 */
export function buildAgentsPath(appId, options = {}) {
    const { conversationId, action, queryParams = {} } = options;

    let path = `/api/apps/${appId}/agents`;

    if (action === 'conversations') path += '/conversations';
    if (conversationId) path += `/${conversationId}`;
    if (action === 'messages') path += '/messages';

    const qs = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            qs.set(key, String(value));
        }
    });

    const queryString = qs.toString();
    if (queryString) path += '?' + queryString;

    return path;
}

/**
 * Helper to build app-logs API path
 */
export function buildLogsPath(appId, options = {}) {
    const { action, queryParams = {} } = options;

    let path = `/api/app-logs/${appId}`;

    if (action) path += `/${action}`;

    const qs = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            qs.set(key, String(value));
        }
    });

    const queryString = qs.toString();
    if (queryString) path += '?' + queryString;

    return path;
}

/**
 * Helper to build auth API path
 * auth.me uses /entities/User/me
 */
export function buildAuthPath(appId, action) {
    if (action === 'me' || action === 'check') {
        return `/api/apps/${appId}/entities/User/me`;
    }
    // For login/register, those don't go through gateway typically
    return `/api/apps/${appId}/auth/${action}`;
}

/**
 * Helper to build users API path
 */
export function buildUsersPath(appId, action) {
    if (action === 'invite') {
        return `/api/apps/${appId}/runtime/users/invite-user`;
    }
    return `/api/apps/${appId}/users/${action}`;
}

/**
 * Helper to build integrations API path
 */
/**
 * Helper to build integrations API path
 * Matches SDK logic: /apps/{appId}/integration-endpoints/Core/{endpointName}
 * Note: For custom packages it might be different, but focusing on Core for now.
 */
export function buildIntegrationsPath(appId, packageName, endpointName) {
    if (packageName === 'Core') {
        return `/api/apps/${appId}/integration-endpoints/Core/${endpointName}`;
    }
    // For other packages (based on SDK observation):
    return `/api/apps/${appId}/integration-endpoints/installable/${packageName}/integration-endpoints/${endpointName}`;
}

/**
 * Helper to build functions API path
 */
export function buildFunctionsPath(appId, functionName) {
    return `/api/apps/${appId}/functions/${functionName}`;
}

/**
 * Helper to build connectors API path
 */
export function buildConnectorsPath(appId, type) {
    return `/api/apps/${appId}/connectors/${type}/token`;
}

/**
 * Get a Gateway-based database adapter
 * 
 * Returns a Proxy object that mimics the SDK's db.entities interface,
 * but routes all calls through the Gateway. This enables seamless
 * migration from SDK to Gateway with minimal code changes.
 * 
 * Usage:
 *   const db = getGatewayDb();
 *   const records = await db.entities.Updates.list('-created_date', 10);
 *   const record = await db.entities.Updates.get('id123');
 *   await db.entities.Updates.create({ title: 'New' });
 *   await db.entities.Updates.update('id123', { title: 'Updated' });
 *   await db.entities.Updates.delete('id123');
 * 
 * @returns {Object} A Proxy object with db.entities interface
 * @throws {Error} If Gateway configuration is missing
 */
export function getGatewayDb() {
    const config = getGatewayConfig();
    if (!config) {
        throw new Error([
            'Missing Gateway configuration!',
            '',
            'Add to your project .env file:',
            '  BASE44_GATEWAY_URL=https://your-gateway-url',
            '  BASE44_API_KEY=your-api-key',
            '  BASE44_APP_ID=your-app-id'
        ].join('\n'));
    }

    const { appId } = config;

    // Create entity handler for a specific entity name
    const createEntityHandler = (entityName) => ({
        /**
         * Get a single record by ID
         */
        async get(id) {
            const path = buildEntityPath(entityName, appId, { id });
            const result = await callGatewayThin({ path, httpMethod: 'GET' });
            if (!result.success) {
                throw new Error(result.error || 'Gateway get failed');
            }
            return result.data;
        },

        /**
         * List records with optional sorting and pagination
         */
        async list(sort = '-created_date', limit = 100, skip = 0, select = null) {
            const queryParams = { sort, limit, skip };
            if (select) queryParams.select = Array.isArray(select) ? select.join(',') : select;

            const path = buildEntityPath(entityName, appId, { queryParams });
            const result = await callGatewayThin({ path, httpMethod: 'GET' });
            if (!result.success) {
                throw new Error(result.error || 'Gateway list failed');
            }
            return result.data;
        },

        /**
         * Filter records with a query object
         */
        async filter(query, sort = '-created_date', limit = 100, skip = 0, select = null) {
            const queryParams = {
                q: JSON.stringify(query),
                sort,
                limit,
                skip
            };
            if (select) queryParams.select = Array.isArray(select) ? select.join(',') : select;

            const path = buildEntityPath(entityName, appId, { queryParams });
            const result = await callGatewayThin({ path, httpMethod: 'GET' });
            if (!result.success) {
                throw new Error(result.error || 'Gateway filter failed');
            }
            return result.data;
        },

        /**
         * Create a new record
         */
        async create(data) {
            const path = buildEntityPath(entityName, appId);
            const result = await callGatewayThin({ path, httpMethod: 'POST', body: data });
            if (!result.success) {
                throw new Error(result.error || 'Gateway create failed');
            }
            return result.data;
        },

        /**
         * Bulk create multiple records
         */
        async bulkCreate(dataArray) {
            const path = buildEntityPath(entityName, appId, { action: 'bulk' });
            const result = await callGatewayThin({ path, httpMethod: 'POST', body: dataArray });
            if (!result.success) {
                throw new Error(result.error || 'Gateway bulkCreate failed');
            }
            return result.data;
        },

        /**
         * Update an existing record
         */
        async update(id, data) {
            const path = buildEntityPath(entityName, appId, { id });
            const result = await callGatewayThin({ path, httpMethod: 'PUT', body: data });
            if (!result.success) {
                throw new Error(result.error || 'Gateway update failed');
            }
            return result.data;
        },

        /**
         * Delete a record
         */
        async delete(id) {
            const path = buildEntityPath(entityName, appId, { id });
            const result = await callGatewayThin({ path, httpMethod: 'DELETE' });
            if (!result.success) {
                throw new Error(result.error || 'Gateway delete failed');
            }
            return result.data;
        }
    });

    // Return Proxy that creates entity handlers on demand
    return {
        entities: new Proxy({}, {
            get(target, entityName) {
                if (typeof entityName !== 'string') return undefined;
                // Cache handlers
                if (!target[entityName]) {
                    target[entityName] = createEntityHandler(entityName);
                }
                return target[entityName];
            }
        })
    };
}

