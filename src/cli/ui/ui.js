/**
 * CLI UI Module - Premium Visual Components
 * 
 * Provides reusable visual elements for a polished CLI experience.
 * Uses @clack/prompts and chalk for consistent styling.
 * 
 * Created by Tzohar Lary
 * 
 * @module cli/ui
 */

import * as p from '@clack/prompts';
import chalk from 'chalk';

// ============== Constants ==============

const VERSION = '3.5.0';
const AUTHOR = 'Tzohar Lary';
const CLI_NAME = 'base44-cli';

// ============== Banner ==============

/**
 * Display the CLI banner with branding
 * @param {boolean} compact - If true, show minimal banner
 */
export function banner(compact = false) {
    if (compact) {
        console.log(chalk.cyan.bold(`⚡ ${CLI_NAME}`) + chalk.dim(` v${VERSION}`));
        return;
    }

    console.log('');
    console.log(chalk.cyan.bold('  ╔══════════════════════════════════════════╗'));
    console.log(chalk.cyan.bold('  ║') + chalk.white.bold('       Base44 CLI - Unofficial Edition     ') + chalk.cyan.bold('║'));
    console.log(chalk.cyan.bold('  ║') + chalk.dim(`            v${VERSION} • Gateway Mode          `) + chalk.cyan.bold('║'));
    console.log(chalk.cyan.bold('  ╚══════════════════════════════════════════╝'));
    console.log(chalk.dim(`                Created by ${AUTHOR}`));
    console.log('');
}

/**
 * Get version string with author credit
 * @returns {string}
 */
export function getVersionString() {
    return `${CLI_NAME} v${VERSION} (Created by ${AUTHOR})`;
}

// ============== Spinners ==============

/**
 * Execute an async function with a spinner
 * @param {string} message - Message to display while loading
 * @param {Function} asyncFn - Async function to execute
 * @returns {Promise<any>} Result of the async function
 */
export async function spin(message, asyncFn) {
    const spinner = p.spinner();
    spinner.start(message);

    try {
        const result = await asyncFn();
        spinner.stop(chalk.green('✓') + ' ' + message.replace('...', ''));
        return result;
    } catch (err) {
        spinner.stop(chalk.red('✗') + ' ' + message.replace('...', ' failed'));
        throw err;
    }
}

/**
 * Execute multiple tasks with visual progress
 * @param {Array<{title: string, task: Function}>} tasks - Array of task objects
 * @returns {Promise<any[]>} Results of all tasks
 */
export async function runTasks(tasks) {
    return p.tasks(tasks.map(t => ({
        title: t.title,
        task: async (message) => {
            const result = await t.task();
            return result;
        }
    })));
}

// ============== Messages ==============

/**
 * Display a success message
 * @param {string} message - Message to display
 */
export function success(message) {
    console.log(chalk.green('✓') + ' ' + message);
}

/**
 * Display an error message
 * @param {string} message - Message to display
 */
export function error(message) {
    console.log(chalk.red('✗') + ' ' + message);
}

/**
 * Display a warning message
 * @param {string} message - Message to display
 */
export function warn(message) {
    console.log(chalk.yellow('⚠') + ' ' + message);
}

/**
 * Display an info message
 * @param {string} message - Message to display
 */
export function info(message) {
    console.log(chalk.blue('ℹ') + ' ' + message);
}

/**
 * Display a dimmed hint
 * @param {string} message - Message to display
 */
export function hint(message) {
    console.log(chalk.dim('  ' + message));
}

// ============== Layout ==============

/**
 * Display a horizontal divider
 * @param {number} width - Width of the divider
 */
export function divider(width = 50) {
    console.log(chalk.dim('─'.repeat(width)));
}

/**
 * Display a section header
 * @param {string} title - Section title
 */
export function section(title) {
    console.log('');
    console.log(chalk.bold(title));
    divider(40);
}

/**
 * Display a key-value pair
 * @param {string} key - Key name
 * @param {string} value - Value
 */
export function kv(key, value) {
    console.log(chalk.dim('  ' + key + ':') + ' ' + value);
}

// ============== Tables ==============

/**
 * Display data as a simple formatted list
 * @param {Object[]} items - Array of objects to display
 * @param {string[]} keys - Keys to display
 */
export function list(items, keys) {
    for (const item of items) {
        const values = keys.map(k => item[k] ?? '-').join(' | ');
        console.log('  ' + values);
    }
}

// ============== Outro ==============

/**
 * Display a closing message (wraps p.outro)
 * @param {string} message - Closing message
 */
export function outro(message) {
    p.outro(message);
}

/**
 * Display intro message (wraps p.intro)
 * @param {string} message - Intro message
 */
export function intro(message) {
    p.intro(message);
}

export { VERSION, AUTHOR, CLI_NAME };
