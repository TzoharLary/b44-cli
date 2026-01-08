#!/usr/bin/env node
/**
 * Base44 CLI - Unofficial Edition
 * A professional CLI tool for managing Base44 entities via Gateway.
 * 
 * Created by Tzohar Lary
 * 
 * Usage:
 *   b44cli query -e Updates -l 10
 *   b44cli env
 *   b44cli analyze -e Updates schema
 */

import '../core/env.js';
import { Command } from 'commander';
import chalk from 'chalk';
import { printEnvStatus } from '../core/config/index.js';
import { banner, getVersionString, VERSION, AUTHOR } from './ui/index.js';

// Note: Command handlers are imported dynamically to prevent SDK loading issues
// when using gateway mode or when SDK has missing dependencies.

const program = new Command();

// ============== Program Setup ==============

// Display banner on startup (only for interactive commands)
const isHelp = process.argv.includes('--help') || process.argv.includes('-h');
const isVersion = process.argv.includes('--version') || process.argv.includes('-v');
if (!isHelp && !isVersion && process.argv.length > 2) {
    banner(true); // compact banner
}

program
    .name('b44cli')
    .description(chalk.bold('Base44 CLI') + chalk.dim(' - Unofficial Edition by ') + chalk.cyan(AUTHOR))
    .version(getVersionString(), '-v, --version', 'Display version number')
    .option('--no-color', 'Disable colored output');


// ============== Env Command ==============

program
    .command('env')
    .description('Show environment configuration status')
    .action(() => {
        printEnvStatus();
    });

// ============== Query Command ==============

program
    .command('query')
    .description('Query and Read entities (CRUD: Read) from the database')
    .requiredOption('-e, --entity <name>', 'Entity name (e.g., Updates)')
    .option('--id <ids>', 'Get record(s) by ID (comma-separated)')
    .option('-f, --filter <expr>', 'Filter expression (can be used multiple times)', collect, [])
    .option('-s, --select <fields>', 'Comma-separated list of fields')
    .option('-l, --limit <n>', 'Max records to return', '500')
    .option('--skip <n>', 'Records to skip', '0')
    .option('--sort <field>', 'Sort field (prefix with - for desc)', '-created_date')
    .option('-o, --output <format>', 'Output format: json, table, ids', 'json')
    .option('--or', 'Use OR logic between filters')
    .option('--count', 'Return only count')
    .option('--agg <type>', 'Aggregation: count, min:field, max:field')
    .option('--save <path>', 'Save output to file')
    .action(async (options) => {
        try {
            const { queryEntity } = await import('./commands/query.js');
            await queryEntity({
                entity: options.entity,
                ids: options.id ? options.id.split(',').map(s => s.trim()) : [],
                filters: options.filter,
                select: options.select ? options.select.split(',').map(s => s.trim()) : null,
                limit: parseInt(options.limit, 10),
                skip: parseInt(options.skip, 10),
                sort: options.sort,
                orLogic: options.or || false,
                countOnly: options.count || false,
                agg: options.agg || null,
                savePath: options.save || null,
                output: options.output
            });
        } catch (err) {
            console.error(chalk.red('✗ Query failed:'), err.message);
            process.exit(1);
        }
    });



// ============== Init Command ==============

program
    .command('init')
    .description('Initialize project configuration')
    .action(async () => {
        try {
            const { runInit } = await import('./commands/init.js');
            await runInit({});
        } catch (err) {
            console.error(chalk.red('✗ Init failed:'), err.message);
            process.exit(1);
        }
    });



// ============== Create Command ==============

program
    .command('create')
    .description('Create a new record')
    .requiredOption('-e, --entity <name>', 'Entity name')
    .option('-d, --data <json>', 'JSON data for the record')
    .option('--data-file <path>', 'Path to JSON file with data')
    .action(async (options) => {
        if (!options.data && !options.dataFile) {
            console.error(chalk.red('✗ Error: --data or --data-file is required'));
            process.exit(1);
        }
        try {
            const { createEntity } = await import('./commands/create.js');
            await createEntity(options.entity, {
                data: options.data,
                dataFile: options.dataFile,
            });
        } catch (err) {
            console.error(chalk.red('✗ Create failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Update Command ==============

program
    .command('update')
    .description('Update an existing record')
    .requiredOption('-e, --entity <name>', 'Entity name')
    .requiredOption('--id <id>', 'Record ID to update')
    .option('-d, --data <json>', 'JSON data for update')
    .option('--data-file <path>', 'Path to JSON file with data')
    .option('--raw-file <path>', 'Path to raw text file')
    .option('--raw-field <name>', 'Field name for raw file content')
    .option('--convert-md', 'Convert Markdown to HTML')
    .action(async (options) => {
        try {
            const { runUpdate } = await import('./commands/update.js');
            const result = await runUpdate(options.entity, {
                id: options.id,
                data: options.data,
                dataFile: options.dataFile,
                rawFile: options.rawFile,
                rawField: options.rawField,
                convertMd: options.convertMd || false,
            });
            if (result.error) {
                console.error(chalk.red('✗ Error:'), result.error);
                process.exit(1);
            }
            console.log(chalk.green('✓'), result.message);
        } catch (err) {
            console.error(chalk.red('✗ Update failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Delete Command ==============

program
    .command('delete')
    .description('Delete a record or multiple records')
    .requiredOption('-e, --entity <name>', 'Entity name')
    .option('--id <id>', 'Record ID to delete')
    .option('-f, --filter <expr>', 'Filter expression for bulk delete', collect, [])
    .action(async (options) => {
        try {
            const { deleteEntity, deleteManyEntities } = await import('./commands/delete.js');
            if (options.id) {
                await deleteEntity(options.entity, options.id);
                console.log(chalk.green('✓ Record deleted'));
            } else if (options.filter && options.filter.length > 0) {
                await deleteManyEntities(options.entity, options.filter);
            } else {
                throw new Error('Either --id or --filter must be provided');
            }
        } catch (err) {
            console.error(chalk.red('✗ Delete failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Analyze Command ==============

program
    .command('analyze')
    .description('Run analysis on entity data')
    .requiredOption('-e, --entity <name>', 'Entity name')
    .argument('<type>', 'Analysis type: size, quality, schema, length, distinct')
    .option('-l, --limit <n>', 'Max records to analyze', '500')
    .option('--top <n>', 'Number of top results', '10')
    .option('--field <name>', 'Field name (for length, distinct)')
    .option('--threshold <n>', 'Threshold for length analyzer', '100')
    .option('--mode <lt|gt>', 'Comparison mode: lt or gt', 'lt')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (type, options) => {
        try {
            const { runAnalyze } = await import('./commands/analyze.js');
            await runAnalyze(options.entity, type, {
                limit: parseInt(options.limit, 10),
                top: parseInt(options.top, 10),
                field: options.field,
                threshold: parseInt(options.threshold, 10),
                mode: options.mode,
                output: options.output,
                savePath: options.save,
            });
        } catch (err) {
            console.error(chalk.red('✗ Analyze failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Analyzers List Command ==============

program
    .command('analyzers')
    .description('List available analyzers')
    .action(async () => {
        try {
            const { listAnalyzers } = await import('./commands/analyze.js');
            console.log(chalk.bold('\n📊 Available Analyzers:\n'));
            for (const analyzer of listAnalyzers()) {
                console.log(`   ${chalk.cyan(analyzer.name.padEnd(12))} ${chalk.dim(analyzer.description)}`);
            }
            console.log('');
        } catch (err) {
            console.error(chalk.red('✗ Failed to list analyzers:'), err.message);
            process.exit(1);
        }
    });

// ============== Pipe Command ==============

program
    .command('pipe')
    .description('Pipeline: read, transform, and optionally write data')
    .requiredOption('-e, --entity <name>', 'Source entity name')
    .option('-t, --transform <spec>', 'Transform specification (e.g., "id,title_en:title,!raw_html")')
    .option('-f, --filter <expr>', 'Filter expression', collect, [])
    .option('-l, --limit <n>', 'Max records', '500')
    .option('--skip <n>', 'Records to skip', '0')
    .option('--target <entity>', 'Target entity for writing')
    .option('--target-action <action>', 'Action: create, upsert', 'create')
    .option('--target-key-field <field>', 'Key field for upsert')
    .option('--skip-non-null', 'Skip non-null fields in upsert')
    .option('--batch-size <n>', 'Batch size', '100')
    .option('--dry-run', 'Preview mode - no writes')
    .option('--save <path>', 'Save output to file')
    .option('-o, --output <format>', 'Output format', 'json')
    .action(async (options) => {
        try {
            const { runPipe } = await import('./commands/pipe.js');
            await runPipe({
                entity: options.entity,
                transform: options.transform,
                filters: options.filter,
                limit: parseInt(options.limit, 10),
                skip: parseInt(options.skip, 10),
                target: options.target,
                targetAction: options.targetAction,
                targetKeyField: options.targetKeyField,
                skipNonNull: options.skipNonNull || false,
                batchSize: parseInt(options.batchSize, 10),
                dryRun: options.dryRun || false,
                savePath: options.save,
                output: options.output
            });
        } catch (err) {
            console.error(chalk.red('✗ Pipe failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Logs Command ==============
/**
 * IMPORTANT FOR LLMs: 
 * The 'logs stats' and 'logs list' commands are DISABLED.
 * These use @internal APIs (fetchLogs, getStats) that return 401 errors.
 * DO NOT attempt to use or fix them until Base44 releases an SDK update.
 * Only 'logs log <pageName>' works.
 */

const logsCmd = program
    .command('logs')
    .description('Access application logs and statistics');

/*
// DISABLED: logs stats - uses @internal getStats API, returns 401 error
logsCmd
    .command('stats')
    .description('Get application statistics (users, pages, visits)')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (options) => {
        try {
            await getStats({
                output: options.output,
                savePath: options.save || null,
            });
        } catch (err) {
            console.error(chalk.red('✗ Logs stats failed:'), err.message);
            process.exit(1);
        }
    });

// DISABLED: logs list - uses @internal fetchLogs API, returns 401 error
logsCmd
    .command('list')
    .description('List application logs')
    .option('-l, --limit <n>', 'Max logs to return', '100')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (options) => {
        try {
            await fetchLogs({
                limit: parseInt(options.limit, 10),
                output: options.output,
                savePath: options.save || null,
            });
        } catch (err) {
            console.error(chalk.red('✗ Logs list failed:'), err.message);
            process.exit(1);
        }
    });
*/

// Enabled Logs Commands (Gateway)
logsCmd
    .command('stats')
    .description('Get application statistics (users, pages, visits)')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (options) => {
        try {
            const { getStats } = await import('./commands/logs.js');
            await getStats({
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Logs stats failed:'), err.message);
            process.exit(1);
        }
    });

logsCmd
    .command('list')
    .description('List application logs')
    .option('-l, --limit <n>', 'Max logs to return', '100')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (options) => {
        try {
            const { fetchLogs } = await import('./commands/logs.js');
            await fetchLogs({
                limit: parseInt(options.limit, 10),
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Logs list failed:'), err.message);
            process.exit(1);
        }
    });

logsCmd
    .command('log <pageName>')
    .description('Log a page visit')
    .action(async (pageName) => {
        try {
            const { logUserActivity } = await import('./commands/logs.js');
            await logUserActivity(pageName);
        } catch (err) {
            console.error(chalk.red('✗ Log failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Agents Command ==============

const agentsCmd = program
    .command('agents')
    .description('Manage agent conversations (requires ACCESS_TOKEN)');

agentsCmd
    .command('list')
    .description('List all conversations')
    .option('-l, --limit <n>', 'Max conversations to return', '100')
    .option('--skip <n>', 'Number of conversations to skip', '0')
    .option('--sort <field>', 'Sort field', '-created_date')
    .option('-a, --agent <name>', 'Filter by agent name')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (options) => {
        try {
            const { listConversations } = await import('./commands/agents.js');
            await listConversations({
                limit: parseInt(options.limit, 10),
                skip: parseInt(options.skip, 10),
                sort: options.sort,
                agent: options.agent || null,
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Agents list failed:'), err.message);
            process.exit(1);
        }
    });

agentsCmd
    .command('get <conversationId>')
    .description('Get a specific conversation')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .option('--no-messages', 'Exclude messages from output')
    .action(async (conversationId, options) => {
        try {
            const { getConversation } = await import('./commands/agents.js');
            await getConversation(conversationId, {
                output: options.output,
                savePath: options.save || null,
                includeMessages: options.messages !== false
            });
        } catch (err) {
            console.error(chalk.red('✗ Agents get failed:'), err.message);
            process.exit(1);
        }
    });

agentsCmd
    .command('create <agentName>')
    .description('Create a new conversation with an agent')
    .option('-m, --metadata <json>', 'Optional metadata as JSON')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .action(async (agentName, options) => {
        try {
            const { createConversation } = await import('./commands/agents.js');
            await createConversation(agentName, {
                metadata: options.metadata || null,
                output: options.output
            });
        } catch (err) {
            console.error(chalk.red('✗ Agents create failed:'), err.message);
            process.exit(1);
        }
    });

agentsCmd
    .command('whatsapp <agentName>')
    .description('Get WhatsApp connection URL for an agent')
    .action(async (agentName, options) => {
        try {
            const { getWhatsAppURL } = await import('./commands/agents.js');
            await getWhatsAppURL(agentName, {});
        } catch (err) {
            console.error(chalk.red('✗ WhatsApp URL failed:'), err.message);
            process.exit(1);
        }
    });

agentsCmd
    .command('send <conversationId> <message>')
    .description('Send a message to a conversation')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .action(async (conversationId, message, options) => {
        try {
            const { sendMessage } = await import('./commands/agents.js');
            await sendMessage(conversationId, message, {
                output: options.output
            });
        } catch (err) {
            console.error(chalk.red('✗ Agents send failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Function Command ==============

program
    .command('func <functionName>')
    .description('Invoke a backend function')
    .option('-d, --data <json>', 'JSON data to pass to the function')
    .option('--data-file <path>', 'Path to JSON file with data')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    .action(async (functionName, options) => {
        try {
            const { invokeFunction } = await import('./commands/functions.js');
            await invokeFunction(functionName, {
                data: options.data || null,
                dataFile: options.dataFile || null,
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Function failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Auth Command ==============

const authCmd = program
    .command('auth')
    .description('Authentication commands');

authCmd
    .command('me')
    .description('Get current user info')
    .option('-o, --output <format>', 'Output format: json, table', 'json')

    .action(async (options) => {
        try {
            const { getMe } = await import('./commands/auth.js');
            await getMe({
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Auth me failed:'), err.message);
            process.exit(1);
        }
    });

authCmd
    .command('check')
    .description('Check if authenticated')
    .option('-o, --output <format>', 'Output format: json, table', 'json')

    .action(async (options) => {
        try {
            const { checkAuth } = await import('./commands/auth.js');
            await checkAuth({
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Auth check failed:'), err.message);
            process.exit(1);
        }
    });

authCmd
    .command('login')
    .description('Login with email and password')
    .requiredOption('-e, --email <email>', 'User email')
    .requiredOption('-p, --password <password>', 'User password')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .action(async (options) => {
        try {
            const { login } = await import('./commands/auth.js');
            await login(options.email, options.password, { output: options.output });
        } catch (err) {
            console.error(chalk.red('✗ Login failed:'), err.message);
            process.exit(1);
        }
    });

authCmd
    .command('register')
    .description('Register a new user')
    .requiredOption('-e, --email <email>', 'User email')
    .requiredOption('-p, --password <password>', 'User password')
    .option('-r, --referral <code >', 'Referral code')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .action(async (options) => {
        try {
            const { register } = await import('./commands/auth.js');
            await register(options.email, options.password, {
                referralCode: options.referral,
                output: options.output
            });
        } catch (err) {
            console.error(chalk.red('✗ Registration failed:'), err.message);
            process.exit(1);
        }
    });

// ============== Users Command ==============

const usersCmd = program
    .command('users')
    .description('User management commands');

usersCmd
    .command('invite <email>')
    .description('Invite a user to the application')
    .option('-r, --role <role>', 'User role: user or admin', 'user')
    .option('-o, --output <format>', 'Output format: json, table', 'json')

    .action(async (email, options) => {
        try {
            const { inviteUser } = await import('./commands/users.js');
            await inviteUser(email, {
                role: options.role,
                output: options.output,
                savePath: options.save || null
            });
        } catch (err) {
            console.error(chalk.red('✗ User invite failed:'), err.message);
            process.exit(1);
        }
    });



// ============== Integrations Command ==============

program
    .command('int <package> <endpoint>')
    .description('Invoke an integration endpoint (e.g. Gmail sendEmail)')
    .option('-d, --data <json>', 'JSON data to pass to the endpoint')
    .option('--data-file <path>', 'Path to JSON file with data')
    .option('-f, --file <path>', 'Path to file upload (if needed)')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .option('--save <path>', 'Save output to file')
    // InvokeLLM-specific flags
    .option('--internet', 'Add context from internet (for InvokeLLM)')
    .option('--json-schema <schema>', 'JSON schema for structured response (for InvokeLLM)')
    .option('--file-urls <urls>', 'Comma-separated file URLs (for InvokeLLM)')

    .action(async (pkg, endpoint, options) => {
        try {
            const { invokeIntegration } = await import('./commands/integrations.js');
            await invokeIntegration(pkg, endpoint, {
                data: options.data || null,
                dataFile: options.dataFile || null,
                file: options.file || null,
                output: options.output,
                savePath: options.save || null,
                // InvokeLLM-specific options
                internet: options.internet || false,
                jsonSchema: options.jsonSchema || null,
                fileUrls: options.fileUrls || null
            });
        } catch (err) {
            console.error(chalk.red('✗ Integration failed:'), err.message);
            process.exit(1);
        }
    });


// ============== Connectors Command ==============

program
    .command('conn <type>')
    .description('Get access token for a connector (e.g. google, slack)')
    .option('-o, --output <format>', 'Output format: json, table', 'json')
    .action(async (type, options) => {
        try {
            const { getConnectorToken } = await import('./commands/connectors.js');
            await getConnectorToken(type, { output: options.output });
        } catch (err) {
            console.error(chalk.red('✗ Connector failed:'), err.message);
            process.exit(1);
        }
    });





// ============== Helpers ==============

function collect(value, previous) {
    return previous.concat([value]);
}

// ============== Parse ==============

program.parseAsync(process.argv).catch(err => {
    console.error(chalk.red('Fatal error:'), err.message);
    process.exit(1);
});
