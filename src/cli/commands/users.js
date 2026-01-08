/**
 * Users command for Base44 CLI
 * 
 * User management - invite users
 * Note: inviteUser is the only function available in the SDK
 */


import { formatOutput } from '../utils/output.js';
// V2: Thin Proxy imports
import { callGatewayThin, buildUsersPath, getGatewayConfig } from '../../core/utils/gateway-client-thin.js';
import chalk from 'chalk';

/**
 * Invite a user to the application
 * @param {string} email - User email
 * @param {Object} options - { role, output, useGateway, useGatewayThin }
 */
export async function inviteUser(email, options) {
    const { role = 'user', output = 'json', savePath = null } = options;

    if (!email) {
        throw new Error('Email is required');
    }

    if (role !== 'user' && role !== 'admin') {
        throw new Error('Role must be "user" or "admin"');
    }

    // Gateway Mode: Use Thin Proxy
    console.log(chalk.dim(`Inviting ${email} via Gateway...`));
    const config = getGatewayConfig();
    if (!config) throw new Error('Gateway configuration missing. Set BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID.');

    const path = buildUsersPath(config.appId, 'invite');
    const result = await callGatewayThin({ path, httpMethod: 'POST', body: { email, role } });

    if (!result.success) {
        throw new Error(result.error || 'Gateway Thin inviteUser failed');
    }

    console.log(chalk.green(`✓ User invited: ${email} (${role}) [Gateway THIN]`));
    formatOutput(result.data, output, null);
    return result.data;
}
