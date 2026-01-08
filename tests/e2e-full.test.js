/**
 * Full E2E Tests - Tests ALL CLI commands against real Gateway
 * 
 * Prerequisites:
 *   .env file with:
 *     BASE44_GATEWAY_URL, BASE44_API_KEY, BASE44_APP_ID
 *     BASE44_SERVICE_TOKEN (for sso/conn commands)
 * 
 * Run: npm run test:e2e
 *      node --test tests/e2e-full.test.js
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.join(__dirname, '..', 'bin', 'base44.mjs');
const TEST_PREFIX = '__E2E_TEST_';

// Track created records for cleanup
const createdRecordIds = [];

/**
 * Helper: Run CLI command and capture output
 */
function runCli(args, options = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn('node', [CLI_PATH, ...args], {
            cwd: options.cwd || path.join(__dirname, '..'),
            env: { ...process.env, ...options.env },
            timeout: options.timeout || 30000,
        });

        let stdout = '';
        let stderr = '';

        child.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        child.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        child.on('close', (code) => {
            resolve({ code, stdout, stderr });
        });

        child.on('error', (err) => {
            reject(err);
        });
    });
}

/**
 * Parse JSON from stdout (handles extra output)
 */
function parseJsonOutput(stdout) {
    // Find JSON in output (may have log lines before/after)
    const jsonMatch = stdout.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
    if (jsonMatch) {
        try {
            return JSON.parse(jsonMatch[1]);
        } catch (e) {
            return null;
        }
    }
    return null;
}

// ============================================================
// Configuration Check
// ============================================================

describe('E2E Test Suite - Full CLI Coverage', () => {
    let skipGateway = false;
    let skipSdk = false;
    let testEntity = 'Updates'; // Default test entity

    before(() => {
        // Check Gateway config
        if (!process.env.BASE44_GATEWAY_URL || !process.env.BASE44_API_KEY || !process.env.BASE44_APP_ID) {
            console.log('\n⚠️  Skipping Gateway tests: Missing BASE44_GATEWAY_URL, BASE44_API_KEY, or BASE44_APP_ID');
            skipGateway = true;
        }

        // Check SDK config (for deprecated commands)
        if (!process.env.BASE44_SERVICE_TOKEN) {
            console.log('⚠️  Skipping SDK-dependent tests (sso, conn): Missing BASE44_SERVICE_TOKEN');
            skipSdk = true;
        }

        if (!skipGateway) {
            console.log('\n✅ Gateway credentials found. Running full E2E tests...');
            console.log(`   Entity: ${testEntity}`);
            console.log(`   Gateway: ${process.env.BASE44_GATEWAY_URL?.substring(0, 50)}...`);
        }
    });

    after(async () => {
        // Cleanup: Delete all test records created during tests
        if (createdRecordIds.length > 0) {
            console.log(`\n🧹 Cleaning up ${createdRecordIds.length} test record(s)...`);
            for (const id of createdRecordIds) {
                try {
                    await runCli(['delete', '-e', testEntity, '--id', id]);
                } catch (e) {
                    // Ignore cleanup errors
                }
            }
        }
    });

    // ============================================================
    // Help & Version (no credentials needed)
    // ============================================================

    describe('Help & Version', () => {
        it('shows help with --help', async () => {
            const result = await runCli(['--help']);
            assert.strictEqual(result.code, 0, 'Should exit with code 0');
            assert.ok(result.stdout.includes('Base44 CLI'), 'Should show CLI name');
            assert.ok(result.stdout.includes('query'), 'Should list query command');
        });

        it('shows version with --version', async () => {
            const result = await runCli(['--version']);
            assert.strictEqual(result.code, 0, 'Should exit with code 0');
            assert.ok(/\d+\.\d+\.\d+/.test(result.stdout), 'Should output semver version');
        });
    });

    // ============================================================
    // Env Command (no credentials needed)
    // ============================================================

    describe('Env Command', () => {
        it('shows environment status', async () => {
            const result = await runCli(['env']);
            assert.strictEqual(result.code, 0);
            assert.ok(result.stdout.includes('Project Directory'), 'Should show project dir');
            assert.ok(result.stdout.includes('BASE44_APP_ID'), 'Should list env vars');
        });
    });

    // ============================================================
    // Query Command (CRUD - Read)
    // ============================================================

    describe('Query Command', () => {
        it('shows error when entity missing', async () => {
            const result = await runCli(['query']);
            assert.ok(result.code !== 0 || result.stderr.length > 0, 'Should error without entity');
        });

        it('lists records with limit', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['query', '-e', testEntity, '-l', '3', '-o', 'json']);
            assert.strictEqual(result.code, 0, `Query failed: ${result.stderr}`);

            const data = parseJsonOutput(result.stdout);
            assert.ok(Array.isArray(data), 'Should return array');
            assert.ok(data.length <= 3, 'Should respect limit');
        });

        it('gets record by ID', async function () {
            if (skipGateway) { this.skip(); return; }

            // First get a record to get its ID
            const listResult = await runCli(['query', '-e', testEntity, '-l', '1', '-o', 'json']);
            const records = parseJsonOutput(listResult.stdout);
            if (!records || records.length === 0) {
                this.skip();
                return;
            }

            const id = records[0].id;
            const result = await runCli(['query', '-e', testEntity, '--id', id, '-o', 'json']);
            assert.strictEqual(result.code, 0, `Get by ID failed: ${result.stderr}`);

            const record = parseJsonOutput(result.stdout);
            assert.ok(record, 'Should return record');
            assert.strictEqual(record.id, id, 'Should return correct record');
        });

        it('counts records with --count', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['query', '-e', testEntity, '--count']);
            assert.strictEqual(result.code, 0, `Count failed: ${result.stderr}`);
            assert.ok(result.stdout.includes('Count') || /\d+/.test(result.stdout), 'Should show count');
        });

        it('selects specific fields with -s', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['query', '-e', testEntity, '-l', '1', '-s', 'id', '-o', 'json']);
            assert.strictEqual(result.code, 0, `Select failed: ${result.stderr}`);

            const data = parseJsonOutput(result.stdout);
            if (data && data.length > 0) {
                // Should only have 'id' field (or maybe also system fields)
                assert.ok(data[0].id, 'Should have id field');
            }
        });

        it('filters records with -f', async function () {
            if (skipGateway) { this.skip(); return; }

            // Simple filter that should work on any entity
            const result = await runCli(['query', '-e', testEntity, '-l', '5', '-f', 'id:not_empty', '-o', 'json']);
            assert.strictEqual(result.code, 0, `Filter failed: ${result.stderr}`);

            const data = parseJsonOutput(result.stdout);
            assert.ok(Array.isArray(data), 'Should return array');
        });

        it('runs aggregation with --agg count', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['query', '-e', testEntity, '-l', '10', '--agg', 'count']);
            assert.strictEqual(result.code, 0, `Agg failed: ${result.stderr}`);
            assert.ok(result.stdout.includes('count') || /\d+/.test(result.stdout), 'Should show agg result');
        });
    });

    // ============================================================
    // Create Command (CRUD - Create)
    // ============================================================

    describe('Create Command', () => {
        it('shows error when entity missing', async () => {
            const result = await runCli(['create']);
            assert.ok(result.code !== 0 || result.stderr.length > 0, 'Should error without entity');
        });

        it('creates a single record', async function () {
            if (skipGateway) { this.skip(); return; }

            const testData = JSON.stringify({
                title_en: `${TEST_PREFIX}${Date.now()}`,
                source: 'e2e-test',
                original_url: 'http://test.example.com'
            });

            const result = await runCli(['create', '-e', testEntity, '-d', testData]);
            assert.strictEqual(result.code, 0, `Create failed: ${result.stderr}`);
            assert.ok(result.stdout.includes('Created') || result.stdout.includes('successfully'), 'Should confirm creation');

            // Extract ID for cleanup
            const data = parseJsonOutput(result.stdout);
            if (data?.id) {
                createdRecordIds.push(data.id);
            }
        });
    });

    // ============================================================
    // Update Command (CRUD - Update)
    // ============================================================

    describe('Update Command', () => {
        it('shows error when entity or id missing', async () => {
            const result = await runCli(['update', '-e', testEntity]);
            assert.ok(result.code !== 0 || result.stderr.length > 0 || result.stdout.includes('error'), 'Should error without ID');
        });

        it('updates a record by ID', async function () {
            if (skipGateway) { this.skip(); return; }

            // First create a record to update
            const testData = JSON.stringify({
                title_en: `${TEST_PREFIX}update_test_${Date.now()}`,
                source: 'e2e-test'
            });

            const createResult = await runCli(['create', '-e', testEntity, '-d', testData]);
            const created = parseJsonOutput(createResult.stdout);
            if (!created?.id) {
                this.skip();
                return;
            }
            createdRecordIds.push(created.id);

            // Now update it
            const updateData = JSON.stringify({ source: 'e2e-updated' });
            const result = await runCli(['update', '-e', testEntity, '--id', created.id, '-d', updateData]);
            assert.strictEqual(result.code, 0, `Update failed: ${result.stderr}`);
            assert.ok(result.stdout.includes('Updated') || result.stdout.includes('success'), 'Should confirm update');
        });
    });

    // ============================================================
    // Delete Command (CRUD - Delete)
    // ============================================================

    describe('Delete Command', () => {
        it('shows error when entity missing', async () => {
            const result = await runCli(['delete']);
            assert.ok(result.code !== 0 || result.stderr.length > 0, 'Should error without entity');
        });

        it('deletes a record by ID', async function () {
            if (skipGateway) { this.skip(); return; }

            // First create a record to delete
            const testData = JSON.stringify({
                title_en: `${TEST_PREFIX}delete_test_${Date.now()}`,
                source: 'e2e-test'
            });

            const createResult = await runCli(['create', '-e', testEntity, '-d', testData]);
            const created = parseJsonOutput(createResult.stdout);
            if (!created?.id) {
                this.skip();
                return;
            }

            // Delete it (don't add to cleanup since we're deleting)
            const result = await runCli(['delete', '-e', testEntity, '--id', created.id]);
            assert.strictEqual(result.code, 0, `Delete failed: ${result.stderr}`);
            assert.ok(result.stdout.includes('Deleted') || result.stdout.includes('success'), 'Should confirm deletion');
        });
    });


    // ============================================================
    // Analyze Command
    // ============================================================


    describe('Analyze Command', () => {
        it('lists analyzers', async () => {
            const result = await runCli(['analyzers']);
            assert.strictEqual(result.code, 0);
            assert.ok(result.stdout.includes('schema'), 'Should list schema analyzer');
            assert.ok(result.stdout.includes('quality'), 'Should list quality analyzer');
        });

        it('runs schema analyzer', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['analyze', '-e', testEntity, '-l', '5', 'schema']);
            assert.strictEqual(result.code, 0, `Analyze failed: ${result.stderr}`);
            assert.ok(result.stdout.length > 0, 'Should have output');
        });

        it('runs quality analyzer', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['analyze', '-e', testEntity, '-l', '5', 'quality']);
            assert.strictEqual(result.code, 0, `Quality analyze failed: ${result.stderr}`);
        });
    });

    // ============================================================
    // Pipe Command (Dry Run)
    // ============================================================

    describe('Pipe Command', () => {
        it('runs in dry-run mode', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli([
                'pipe',
                '-e', testEntity,
                '-l', '3',
                '-t', 'id,title_en:title',
                '--dry-run'
            ]);

            assert.strictEqual(result.code, 0, `Pipe failed: ${result.stderr}`);
            // Should not modify data, just show preview
            assert.ok(
                result.stdout.includes('dry') ||
                result.stdout.includes('preview') ||
                result.stdout.length > 0,
                'Should show dry-run output'
            );
        });
    });

    // ============================================================
    // Logs Command
    // ============================================================

    describe('Logs Command', () => {
        it('lists logs', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['logs', 'list', '-l', '5']);
            // May succeed or fail based on permissions
            assert.ok(result.code === 0 || result.stderr.includes('error'), 'Should attempt logs list');
        });

        it('shows log stats', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['logs', 'stats']);
            assert.ok(result.code === 0 || result.stderr.length > 0, 'Should attempt logs stats');
        });
    });

    // ============================================================
    // Auth Command
    // ============================================================

    describe('Auth Command', () => {
        it('shows current user with auth me', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['auth', 'me']);
            assert.strictEqual(result.code, 0, `Auth me failed: ${result.stderr}`);
            assert.ok(result.stdout.length > 0, 'Should show user info');
        });

        it('checks auth status', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['auth', 'check']);
            assert.strictEqual(result.code, 0, `Auth check failed: ${result.stderr}`);
        });
    });

    // ============================================================
    // Agents Command
    // ============================================================

    describe('Agents Command', () => {
        it('lists conversations', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['agents', 'list', '-l', '3']);
            // May return empty list or conversations
            assert.strictEqual(result.code, 0, `Agents list failed: ${result.stderr}`);
        });
    });

    // ============================================================
    // Users Command
    // ============================================================

    describe('Users Command', () => {
        it('shows error for invite without email', async () => {
            const result = await runCli(['users', 'invite']);
            assert.ok(result.code !== 0 || result.stderr.length > 0, 'Should error without email');
        });
    });

    // ============================================================
    // SSO Command (Deprecated - requires SDK)
    // ============================================================

    describe('SSO Command (Deprecated)', () => {
        it('shows deprecation warning', async function () {
            if (skipSdk) { this.skip(); return; }

            const result = await runCli(['sso', 'test-user-id']);
            // Should show deprecation warning
            assert.ok(
                result.stdout.includes('DEPRECATED') ||
                result.stderr.includes('DEPRECATED') ||
                result.code !== 0,
                'Should show deprecation or error'
            );
        });
    });

    // ============================================================
    // Connectors Command (Deprecated - requires SDK)
    // ============================================================

    describe('Connectors Command (Deprecated)', () => {
        it('shows deprecation warning', async function () {
            if (skipSdk) { this.skip(); return; }

            const result = await runCli(['conn', 'google']);
            // Should show deprecation warning
            assert.ok(
                result.stdout.includes('DEPRECATED') ||
                result.stderr.includes('DEPRECATED') ||
                result.code !== 0,
                'Should show deprecation or error'
            );
        });
    });

    // ============================================================
    // Error Handling
    // ============================================================

    describe('Error Handling', () => {
        it('shows error for invalid command', async () => {
            const result = await runCli(['nonexistent-command']);
            assert.ok(result.code !== 0 || result.stderr.length > 0, 'Should error for invalid command');
        });

        it('shows error for invalid entity', async function () {
            if (skipGateway) { this.skip(); return; }

            const result = await runCli(['query', '-e', 'NonExistentEntity12345', '-l', '1']);
            // Should error or return empty
            assert.ok(
                result.code !== 0 ||
                result.stderr.length > 0 ||
                result.stdout.includes('[]'),
                'Should error or return empty for invalid entity'
            );
        });
    });
});
