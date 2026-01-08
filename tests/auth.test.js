/**
 * Auth Commands - Unit Tests
 * 
 * Tests for auth command VALIDATION logic only.
 * Does NOT call the actual API - tests input validation and error handling.
 * 
 * E2E tests for auth commands are in e2e-full.test.js
 * 
 * Run: node --test tests/auth.test.js
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { checkAuth } from '../src/cli/commands/auth.js';

describe('Auth Command Validation', () => {
    let originalAccessToken;

    beforeEach(() => {
        // Save original token
        originalAccessToken = process.env.BASE44_ACCESS_TOKEN;
    });

    afterEach(() => {
        // Restore original token
        if (originalAccessToken) {
            process.env.BASE44_ACCESS_TOKEN = originalAccessToken;
        } else {
            delete process.env.BASE44_ACCESS_TOKEN;
        }
    });

    describe('checkAuth - token validation', () => {
        it('throws error when ACCESS_TOKEN is missing', async () => {
            // Unset token
            delete process.env.BASE44_ACCESS_TOKEN;

            await assert.rejects(
                async () => await checkAuth({ output: 'json' }),
                /Missing ACCESS_TOKEN/,
                'Should require ACCESS_TOKEN'
            );
        });

        it('throws error when ACCESS_TOKEN is empty string', async () => {
            process.env.BASE44_ACCESS_TOKEN = '';

            await assert.rejects(
                async () => await checkAuth({ output: 'json' }),
                /Missing ACCESS_TOKEN/,
                'Should reject empty token'
            );
        });

        it('throws error when ACCESS_TOKEN is whitespace only', async () => {
            process.env.BASE44_ACCESS_TOKEN = '   ';

            await assert.rejects(
                async () => await checkAuth({ output: 'json' }),
                /Missing ACCESS_TOKEN/,
                'Should reject whitespace-only token'
            );
        });
    });

    // Note: login() function validation cannot be tested without calling API
    // because it requires email/password to be sent to the server.
    // Login E2E tests are in e2e-full.test.js
});
