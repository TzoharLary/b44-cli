/**
 * Users Commands - Unit Tests
 * 
 * Tests for user command VALIDATION logic only.
 * Does NOT call the actual API - tests input validation before API calls.
 * 
 * E2E tests for users commands are in e2e-full.test.js
 * 
 * Run: node --test tests/users.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Users Command Validation', () => {
    describe('inviteUser - input validation', () => {
        it('throws error when email is missing', async () => {
            const { inviteUser } = await import('../src/cli/commands/users.js');

            await assert.rejects(
                async () => await inviteUser('', { role: 'user', output: 'json' }),
                /Email is required/,
                'Should require email'
            );
        });

        it('throws error when email is null', async () => {
            const { inviteUser } = await import('../src/cli/commands/users.js');

            await assert.rejects(
                async () => await inviteUser(null, { role: 'user', output: 'json' }),
                /Email is required/,
                'Should require email'
            );
        });

        it('throws error for invalid role "superadmin"', async () => {
            const { inviteUser } = await import('../src/cli/commands/users.js');

            await assert.rejects(
                async () => await inviteUser('test@example.com', { role: 'superadmin', output: 'json' }),
                /Role must be "user" or "admin"/,
                'Should reject invalid role'
            );
        });

        it('throws error for invalid role "guest"', async () => {
            const { inviteUser } = await import('../src/cli/commands/users.js');

            await assert.rejects(
                async () => await inviteUser('test@example.com', { role: 'guest', output: 'json' }),
                /Role must be "user" or "admin"/,
                'Should reject invalid role'
            );
        });

        it('throws error for empty role', async () => {
            const { inviteUser } = await import('../src/cli/commands/users.js');

            await assert.rejects(
                async () => await inviteUser('test@example.com', { role: '', output: 'json' }),
                /Role must be "user" or "admin"/,
                'Should reject empty role'
            );
        });
    });

    // Note: Valid role tests removed - they would call the Gateway/API
    // which is tested in e2e-full.test.js
});
