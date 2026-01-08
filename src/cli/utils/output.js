/**
 * Output formatting utilities with colored output
 */

import chalk from 'chalk';
import fs from 'fs';

/**
 * Format and output data in the specified format
 */
export function formatOutput(data, format = 'json', savePath = null) {
    let output;

    switch (format.toLowerCase()) {
        case 'table':
            output = formatAsTable(data);
            console.log(output);
            break;
        case 'ids':
            output = formatAsIds(data);
            console.log(output);
            break;
        case 'json':
        default:
            output = JSON.stringify(data, null, 2);
            console.log(output);
    }

    if (savePath) {
        const jsonOutput = JSON.stringify(data, null, 2);
        fs.writeFileSync(savePath, jsonOutput, 'utf8');
        console.log(chalk.green(`\n✓ Saved to ${savePath}`));
    }
}

function formatAsTable(data) {
    if (!Array.isArray(data) || data.length === 0) {
        return chalk.dim('No data');
    }

    const keys = Object.keys(data[0]).slice(0, 5);
    const header = keys.map(k => chalk.bold(k.padEnd(20))).join(' | ');
    const separator = chalk.dim('-'.repeat(header.length));

    const rows = data.slice(0, 20).map(row => {
        return keys.map(k => {
            let val = row[k];
            if (val === null || val === undefined) {
                return chalk.dim('null'.padEnd(20));
            }
            if (typeof val === 'object') {
                val = JSON.stringify(val);
            }
            return String(val).slice(0, 18).padEnd(20);
        }).join(' | ');
    });

    let result = '\n' + header + '\n' + separator + '\n' + rows.join('\n');

    if (data.length > 20) {
        result += chalk.dim(`\n... and ${data.length - 20} more rows`);
    }

    return result;
}

function formatAsIds(data) {
    if (!Array.isArray(data)) {
        return data?.id || '';
    }
    return data.map(r => r.id).join('\n');
}

/**
 * Log success message
 */
export function logSuccess(message) {
    console.log(chalk.green('✓'), message);
}

/**
 * Log error message
 */
export function logError(message) {
    console.error(chalk.red('✗'), message);
}

/**
 * Log warning message
 */
export function logWarning(message) {
    console.warn(chalk.yellow('⚠'), message);
}

/**
 * Log info message
 */
export function logInfo(message) {
    console.log(chalk.blue('ℹ'), message);
}

/**
 * Log debug message (only if DEBUG env is set)
 */
export function logDebug(message) {
    if (process.env.DEBUG) {
        console.log(chalk.dim('[debug]'), message);
    }
}
