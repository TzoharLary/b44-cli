/**
 * Init Command Unit Tests
 * 
 * Tests for the init command functionality.
 * The init command creates a .env template file.
 * 
 * Run: node --test tests/init.test.js
 */

import { describe, it, before, after, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';
import os from 'os';

describe('Init Command', () => {
    let tempDir;
    let envPath;
    let originalCwd;
    let runInit;

    before(async () => {
        // Create temp directory
        tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-init-test-'));

        // Import module
        const initModule = await import('../src/cli/commands/init.js');
        runInit = initModule.runInit;
    });

    after(() => {
        // Cleanup
        if (tempDir && fs.existsSync(tempDir)) {
            fs.rmSync(tempDir, { recursive: true, force: true });
        }
    });

    beforeEach(() => {
        // Setup
        envPath = path.join(tempDir, '.env');
        originalCwd = process.cwd();

        // Clean any existing .env
        if (fs.existsSync(envPath)) {
            fs.unlinkSync(envPath);
        }
    });

    afterEach(() => {
        process.chdir(originalCwd);
    });

    describe('runInit', () => {
        it('creates .env file if it does not exist', async () => {
            process.chdir(tempDir);

            assert.strictEqual(fs.existsSync(envPath), false);

            await runInit({});

            assert.ok(fs.existsSync(envPath), '.env should be created');
        });

        it('creates .env with required variables', async () => {
            process.chdir(tempDir);

            await runInit({});

            const content = fs.readFileSync(envPath, 'utf-8');
            assert.ok(content.includes('BASE44_GATEWAY_URL'), 'Should include GATEWAY_URL');
            assert.ok(content.includes('BASE44_API_KEY'), 'Should include API_KEY');
            assert.ok(content.includes('BASE44_APP_ID'), 'Should include APP_ID');
        });

        it('does not overwrite existing .env', async () => {
            process.chdir(tempDir);

            // Create existing .env with custom content
            const customContent = 'MY_CUSTOM_VAR=test123';
            fs.writeFileSync(envPath, customContent);

            await runInit({});

            const content = fs.readFileSync(envPath, 'utf-8');
            assert.strictEqual(content, customContent, 'Existing .env should not be overwritten');
        });
    });
});
