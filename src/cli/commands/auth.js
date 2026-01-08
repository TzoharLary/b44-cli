/**
 * Auth command for Base44 CLI
 * 
 * User authentication and management
 */


import { formatOutput } from '../utils/output.js';
import chalk from 'chalk';
// V2: Thin Proxy imports
import { callGatewayThin, buildAuthPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';

/**
 * Get current user info
 * @param {Object} options - { output, useGateway, useGatewayThin }
 */
export async function getMe(options) {
    const { output = 'json', savePath = null } = options;

    console.log(chalk.dim('Getting user info via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildAuthPath(config.appId, 'me');
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    if (!result.success) {
        throw new Error(result.error || 'Gateway auth.me failed');
    }

    console.log(chalk.green('✓ User info retrieved (Gateway)'));
    formatOutput(result.data, output, null);
    return result.data;
}

/**
 * Check if currently authenticated
 * @param {Object} options - { output }
 */
export async function checkAuth(options) {
    const { output = 'json' } = options;

    console.log(chalk.dim('Checking auth via Gateway...'));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway V2 configuration missing.');

    const path = buildAuthPath(config.appId, 'check');
    const result = await callGatewayThin({ path, httpMethod: 'GET' });

    const isAuth = result.success && result.data != null;
    const outputResult = { authenticated: isAuth };

    if (isAuth) {
        console.log(chalk.green('✓ Authenticated (Gateway)'));
    } else {
        console.log(chalk.yellow('⚠ Not authenticated (Gateway)'));
    }

    formatOutput(outputResult, output, null);
    return outputResult;
}

// Helper for public auth calls
async function callPublicAuthApi(action, body, appId) {
    // Base44 System API URL (matches SDK's serverUrl)
    const BASE_URL = process.env.BASE44_SYSTEM_API_URL || 'https://base44.app';

    // Auth endpoints structure: ${baseURL}/apps/{appId}/auth/{action}
    // SDK uses serverUrl + '/api' as baseURL
    const url = `${BASE_URL}/api/apps/${appId}/auth/${action}`;

    if (process.env.DEBUG) {
        console.log(chalk.dim(`[Auth] POST ${url}`));
    }

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });

    const result = await response.json();

    if (!response.ok || result.error) {
        throw new Error(result.error || result.message || `Auth failed: ${response.statusText}`);
    }

    return result;
}

/**
 * Login with email and password to get access token
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {Object} options - { output }
 */
export async function login(email, password, options) {
    const { output = 'json' } = options;

    if (!email || !password) {
        throw new Error('Email and password are required');
    }

    const appId = process.env.BASE44_APP_ID;
    if (!appId) {
        throw new Error('APP_ID is required for login. Add BASE44_APP_ID to your .env file.');
    }

    console.log(chalk.dim(`Logging in as ${email}...`));

    // Direct HTTP call - No SDK required
    const result = await callPublicAuthApi('login', { email, password }, appId);

    if (result.access_token) {
        console.log(chalk.green('✓ Login successful'));
        console.log(chalk.dim('Access token:'));
        console.log(result.access_token);
        console.log(chalk.dim('\nTo use this token, run:'));
        console.log(chalk.cyan(`export BASE44_ACCESS_TOKEN=${result.access_token}`));
    }

    if (output === 'json') {
        formatOutput({
            success: true,
            user: result.user,
            access_token: result.access_token,
            expires_in: result.expires_in
        }, output, null);
    }

    return result;
}

/**
 * Register a new user
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {Object} options - { referralCode, output }
 */
export async function register(email, password, options) {
    const { referralCode = null, output = 'json' } = options;

    if (!email || !password) {
        throw new Error('Email and password are required');
    }

    const appId = process.env.BASE44_APP_ID;
    if (!appId) {
        throw new Error('APP_ID is required for registration. Add BASE44_APP_ID to your .env file.');
    }

    console.log(chalk.dim(`Registering user ${email}...`));

    // Direct HTTP call - No SDK required
    const body = {
        email,
        password,
        referral_code: referralCode
    };

    const result = await callPublicAuthApi('register', body, appId);

    console.log(chalk.green('✓ Registration successful'));

    if (output === 'json') {
        formatOutput(result, output, null);
    }

    return result;
}
