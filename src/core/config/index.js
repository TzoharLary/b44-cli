/**
 * Base44 CLI Configuration Helper
 * 
 * Displays status of environment variables from project .env file.
 * The CLI reads credentials from your project's .env file only.
 */

import '../env.js';
import chalk from 'chalk';
import { existsSync } from 'fs';
import { join, resolve } from 'path';

/**
 * Check if project .env file exists in CWD or parent directory
 */
export function hasProjectEnv() {
    const cwdEnv = join(process.cwd(), '.env');
    const parentEnv = resolve(process.cwd(), '..', '.env');
    return existsSync(cwdEnv) || existsSync(parentEnv);
}

/**
 * Mask a token for display (show only last 4 chars)
 */
function maskToken(token) {
    if (!token) return null;
    return '***' + token.slice(-4);
}

/**
 * Get current environment status
 */
export function getEnvStatus() {
    return {
        APP_ID: process.env.BASE44_APP_ID || null,
        SERVICE_TOKEN: maskToken(process.env.BASE44_SERVICE_TOKEN),
        ACCESS_TOKEN: maskToken(process.env.BASE44_ACCESS_TOKEN),
        GATEWAY_URL: process.env.BASE44_GATEWAY_URL || null,
        API_KEY: maskToken(process.env.BASE44_API_KEY),
        hasEnvFile: hasProjectEnv(),
        cwd: process.cwd(),
    };
}

/**
 * Check if required configuration is present
 */
export function isConfigured() {
    return process.env.BASE44_APP_ID && process.env.BASE44_SERVICE_TOKEN;
}

/**
 * Check if gateway configuration is present
 */
export function isGatewayConfigured() {
    return process.env.BASE44_GATEWAY_URL && process.env.BASE44_API_KEY;
}

/**
 * Print environment status
 */
export function printEnvStatus() {
    const status = getEnvStatus();
    const cwdEnv = join(process.cwd(), '.env');
    const parentEnv = resolve(process.cwd(), '..', '.env');

    let envLocation = 'Not found';
    if (existsSync(cwdEnv)) envLocation = 'Found in current directory';
    else if (existsSync(parentEnv)) envLocation = 'Found in parent directory';

    console.log(chalk.bold('\n📁 Project Directory:'));
    console.log(`   ${chalk.dim(status.cwd)}\n`);

    console.log(chalk.bold('📄 .env File:'));
    console.log(`   ${status.hasEnvFile ? chalk.green('✓ ' + envLocation) : chalk.red('✗ ' + envLocation)}\n`);

    console.log(chalk.bold('🔑 SDK Configuration:'));
    console.log(`   BASE44_APP_ID:        ${status.APP_ID ? chalk.green(status.APP_ID) : chalk.red('Not set')}`);
    console.log(`   BASE44_SERVICE_TOKEN: ${status.SERVICE_TOKEN ? chalk.green(status.SERVICE_TOKEN) : chalk.red('Not set')}`);
    console.log(`   BASE44_ACCESS_TOKEN:  ${status.ACCESS_TOKEN ? chalk.green(status.ACCESS_TOKEN) : chalk.yellow('Not set (optional)')}`);

    console.log(chalk.bold('\n🌐 Gateway Configuration:'));
    console.log(`   BASE44_GATEWAY_URL:   ${status.GATEWAY_URL ? chalk.green('Set (' + status.GATEWAY_URL.substring(0, 50) + '...)') : chalk.yellow('Not set (optional)')}`);
    console.log(`   BASE44_API_KEY:       ${status.API_KEY ? chalk.green(status.API_KEY) : chalk.yellow('Not set (optional)')}`);

    if (!isConfigured() && !isGatewayConfigured()) {
        console.log(chalk.red('\n✗ Missing required configuration'));
        console.log(chalk.dim('\nCreate a .env file in your project with:'));
        console.log(chalk.cyan('   BASE44_APP_ID=your-app-id'));
        console.log(chalk.cyan('   BASE44_SERVICE_TOKEN=your-service-token'));
        console.log(chalk.dim('\nOr for Gateway mode:'));
        console.log(chalk.cyan('   BASE44_GATEWAY_URL=https://your-app.base44.app/api/apps/{appId}/functions/cliGateway'));
        console.log(chalk.cyan('   BASE44_API_KEY=your-api-key'));
    } else if (isConfigured() && isGatewayConfigured()) {
        console.log(chalk.green('\n✓ Ready to use (SDK + Gateway)'));
    } else if (isConfigured()) {
        console.log(chalk.green('\n✓ Ready to use (SDK mode)'));
    } else {
        console.log(chalk.green('\n✓ Ready to use (Gateway mode only)'));
    }
}

