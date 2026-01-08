/**
 * Init Command - Project initialization
 * 
 * Creates a .env template file to help users get started with the CLI.
 * 
 * @module cli/commands/init
 */

import chalk from 'chalk';
import fs from 'fs';
import path from 'path';

/**
 * Run the init command
 * @param {Object} options - Command options
 */
export async function runInit(options = {}) {
    // Determine project root: if we are in 'base44-cli', assume project root is one level up.
    // Otherwise, assume current directory is project root.
    const currentDir = process.cwd();
    const isCliDir = path.basename(currentDir) === 'base44-cli';
    const projectRoot = isCliDir ? path.resolve(currentDir, '..') : currentDir;

    const envPath = path.resolve(projectRoot, '.env');

    console.log('');
    console.log(chalk.bold('🚀 Base44 CLI Initialization'));
    console.log(chalk.dim('─'.repeat(40)));
    console.log(chalk.dim(`Target Project Root: ${projectRoot}`));

    // Create .env if it doesn't exist
    if (!fs.existsSync(envPath)) {
        const envTemplate = [
            '# Base44 Gateway Configuration',
            '# Get your Function URL from: Dashboard > Code > Your Backend > API (bottom-left)',
            'BASE44_GATEWAY_URL=',
            'BASE44_API_KEY=',
            'BASE44_APP_ID=',
            '',
            '# Optional Debugging',
            '# DEBUG=true'
        ].join('\n');

        try {
            fs.writeFileSync(envPath, envTemplate);
            console.log(chalk.green('✓') + ' Created environment file: ' + chalk.cyan('.env'));
        } catch (err) {
            console.error(chalk.red('✗ Failed to create .env file:'), err.message);
        }
    } else {
        console.log(chalk.green('✓') + ' Environment file exists: ' + chalk.cyan('.env'));
    }

    console.log('');
    console.log(chalk.bold('Next Steps:'));
    console.log('1. Deploy the Gateway function (see SETUP.md)');
    console.log('2. Open ' + chalk.cyan('.env') + ' and add your credentials.');
    console.log('3. Add ' + chalk.cyan('.env') + ' to your ' + chalk.cyan('.gitignore') + ' file!');
    console.log('4. Start using the CLI:');
    console.log(chalk.cyan('   b44cli query -e YourEntity -l 10'));
    console.log('');
}
