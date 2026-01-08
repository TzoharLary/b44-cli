/**
 * Gateway Client Thin Unit Tests
 * 
 * Tests for path building functions in gateway-client-thin.
 * These are pure unit tests that don't require external services.
 * 
 * Run: node --test tests/gateway-thin.test.js
 */

import { describe, it, before, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';

describe('Gateway Client Thin', () => {
    let getGatewayConfig;
    let buildEntityPath;
    let buildAgentsPath;
    let buildLogsPath;
    let buildAuthPath;
    let buildUsersPath;
    let buildIntegrationsPath;
    let buildFunctionsPath;

    // Store original env
    let originalEnv;

    before(async () => {
        const module = await import('../src/core/utils/gateway-client-thin.js');
        getGatewayConfig = module.getGatewayConfig;
        buildEntityPath = module.buildEntityPath;
        buildAgentsPath = module.buildAgentsPath;
        buildLogsPath = module.buildLogsPath;
        buildAuthPath = module.buildAuthPath;
        buildUsersPath = module.buildUsersPath;
        buildIntegrationsPath = module.buildIntegrationsPath;
        buildFunctionsPath = module.buildFunctionsPath;
    });

    beforeEach(() => {
        // Save original env
        originalEnv = { ...process.env };
    });

    afterEach(() => {
        // Restore original env
        process.env = originalEnv;
    });

    describe('getGatewayConfig', () => {
        it('returns null when env vars missing', () => {
            delete process.env.BASE44_GATEWAY_URL;
            delete process.env.BASE44_API_KEY;
            delete process.env.BASE44_APP_ID;

            const config = getGatewayConfig();
            assert.strictEqual(config, null);
        });

        it('returns config when all env vars present', () => {
            process.env.BASE44_GATEWAY_URL = 'https://test.example.com/gateway';
            process.env.BASE44_API_KEY = 'test-api-key';
            process.env.BASE44_APP_ID = 'test-app-id';

            const config = getGatewayConfig();

            assert.ok(config);
            assert.strictEqual(config.gatewayUrl, 'https://test.example.com/gateway');
            assert.strictEqual(config.apiKey, 'test-api-key');
            assert.strictEqual(config.appId, 'test-app-id');
        });

        it('returns null when one env var missing', () => {
            process.env.BASE44_GATEWAY_URL = 'https://test.example.com/gateway';
            process.env.BASE44_API_KEY = 'test-api-key';
            delete process.env.BASE44_APP_ID;

            const config = getGatewayConfig();
            assert.strictEqual(config, null);
        });
    });

    describe('buildEntityPath', () => {
        const appId = 'my-app';

        it('builds basic entity path', () => {
            const path = buildEntityPath('Updates', appId);
            assert.strictEqual(path, '/api/apps/my-app/entities/Updates');
        });

        it('builds path with record ID', () => {
            const path = buildEntityPath('Updates', appId, { id: '12345' });
            assert.strictEqual(path, '/api/apps/my-app/entities/Updates/12345');
        });

        it('builds path with action', () => {
            const path = buildEntityPath('Updates', appId, { action: 'count' });
            assert.strictEqual(path, '/api/apps/my-app/entities/Updates/count');
        });

        it('builds path with id and action', () => {
            const path = buildEntityPath('Updates', appId, { id: '12345', action: 'comments' });
            assert.strictEqual(path, '/api/apps/my-app/entities/Updates/12345/comments');
        });

        it('adds query parameters', () => {
            const path = buildEntityPath('Updates', appId, {
                queryParams: { limit: 10, sort: '-created_date' }
            });

            assert.ok(path.includes('?'));
            assert.ok(path.includes('limit=10'));
            assert.ok(path.includes('sort=-created_date'));
        });

        it('ignores null/undefined query params', () => {
            const path = buildEntityPath('Updates', appId, {
                queryParams: { limit: 10, skip: null, filter: undefined }
            });

            assert.ok(path.includes('limit=10'));
            assert.ok(!path.includes('skip'));
            assert.ok(!path.includes('filter'));
        });
    });

    describe('buildAgentsPath', () => {
        const appId = 'my-app';

        it('builds basic agents path', () => {
            const path = buildAgentsPath(appId);
            assert.strictEqual(path, '/api/apps/my-app/agents');
        });

        it('builds conversations path', () => {
            const path = buildAgentsPath(appId, { action: 'conversations' });
            assert.strictEqual(path, '/api/apps/my-app/agents/conversations');
        });

        it('builds specific conversation path', () => {
            const path = buildAgentsPath(appId, {
                action: 'conversations',
                conversationId: 'conv-123'
            });
            assert.strictEqual(path, '/api/apps/my-app/agents/conversations/conv-123');
        });

        it('builds messages path', () => {
            const path = buildAgentsPath(appId, {
                conversationId: 'conv-123',
                action: 'messages'
            });
            // Based on code logic: /agents + /conv-123 + /messages
            assert.strictEqual(path, '/api/apps/my-app/agents/conv-123/messages');
        });

        it('adds query parameters', () => {
            const path = buildAgentsPath(appId, {
                action: 'conversations',
                queryParams: { limit: 20, agent_name: 'TestAgent' }
            });

            assert.ok(path.includes('limit=20'));
            assert.ok(path.includes('agent_name=TestAgent'));
        });
    });

    describe('buildLogsPath', () => {
        const appId = 'my-app';

        it('builds basic logs path', () => {
            const path = buildLogsPath(appId);
            assert.strictEqual(path, '/api/app-logs/my-app');
        });

        it('builds path with action', () => {
            const path = buildLogsPath(appId, { action: 'stats' });
            assert.strictEqual(path, '/api/app-logs/my-app/stats');
        });

        it('adds query parameters', () => {
            const path = buildLogsPath(appId, {
                queryParams: { limit: 100 }
            });

            assert.ok(path.includes('limit=100'));
        });
    });

    describe('buildAuthPath', () => {
        const appId = 'my-app';

        it('builds me path', () => {
            const path = buildAuthPath(appId, 'me');
            assert.strictEqual(path, '/api/apps/my-app/entities/User/me');
        });

        it('builds check path', () => {
            const path = buildAuthPath(appId, 'check');
            assert.strictEqual(path, '/api/apps/my-app/entities/User/me');
        });

        it('builds other auth paths', () => {
            const path = buildAuthPath(appId, 'login');
            assert.strictEqual(path, '/api/apps/my-app/auth/login');
        });
    });

    describe('buildUsersPath', () => {
        const appId = 'my-app';

        it('builds invite path', () => {
            const path = buildUsersPath(appId, 'invite');
            assert.strictEqual(path, '/api/apps/my-app/runtime/users/invite-user');
        });

        it('builds other users paths', () => {
            const path = buildUsersPath(appId, 'list');
            assert.strictEqual(path, '/api/apps/my-app/users/list');
        });
    });

    describe('buildIntegrationsPath', () => {
        const appId = 'my-app';

        it('builds integration endpoint path', () => {
            const path = buildIntegrationsPath(appId, 'Gmail', 'sendEmail');
            assert.strictEqual(path, '/api/apps/my-app/integrations/Gmail/sendEmail');
        });

        it('builds path for different packages', () => {
            const path = buildIntegrationsPath(appId, 'Core', 'uploadFile');
            assert.strictEqual(path, '/api/apps/my-app/integrations/Core/uploadFile');
        });
    });

    describe('buildFunctionsPath', () => {
        const appId = 'my-app';

        it('builds function invocation path', () => {
            const path = buildFunctionsPath(appId, 'myFunction');
            assert.strictEqual(path, '/api/apps/my-app/functions/myFunction');
        });

        it('builds path for different function names', () => {
            const path = buildFunctionsPath(appId, 'processData');
            assert.strictEqual(path, '/api/apps/my-app/functions/processData');
        });
    });
});
