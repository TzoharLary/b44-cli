/**
 * Gateway Integration Tests
 * 
 * Tests for the Gateway Client (direct REST API)
 * Run: node --test tests/gateway.test.js
 */

import { describe, it, before, after, mock } from 'node:test';
import assert from 'node:assert';
import process from 'process';

// Mock dependencies
// We need to mock 'fetch' which is global in Node 18+
// but we want to intercept calls.

describe('Gateway Client', () => {
    let originalEnv;

    before(() => {
        originalEnv = { ...process.env };
        // Setup valid env for tests
        process.env.BASE44_GATEWAY_URL = 'https://test-app.base44.app/api/gateway';
        process.env.BASE44_API_KEY = 'test-api-key';
    });

    after(() => {
        process.env = originalEnv;
    });

    it('getGatewayConfig reads from env', async () => {
        const { getGatewayConfig } = await import('../src/core/utils/gateway-client.js');
        const config = getGatewayConfig();

        assert.ok(config);
        assert.strictEqual(config.gatewayUrl, 'https://test-app.base44.app/api/gateway');
        assert.strictEqual(config.apiKey, 'test-api-key');
    });

    it('returns null if config missing', async () => {
        // Temporarily unset env
        delete process.env.BASE44_GATEWAY_URL;
        const { getGatewayConfig } = await import('../src/core/utils/gateway-client.js?cachebust=1');

        const config = getGatewayConfig();
        assert.strictEqual(config, null);

        // Restore
        process.env.BASE44_GATEWAY_URL = 'https://test-app.base44.app/api/gateway';
    });

    it('callGateway constructs correct request', async () => {
        // Mock fetch
        const fetchMock = mock.fn(async () => {
            return {
                ok: true,
                status: 200,
                statusText: 'OK',
                json: async () => ({
                    success: true,
                    data: { data: { foo: 'bar' } }
                })
            };
        });

        globalThis.fetch = fetchMock;

        const { callGateway } = await import('../src/core/utils/gateway-client.js?cachebust=2');

        const result = await callGateway('testFunc', { foo: 1 }, { useServiceRole: true });

        // Verify result
        assert.deepStrictEqual(result, { foo: 'bar' });

        // Verify call arguments
        const calls = fetchMock.mock.calls;
        assert.strictEqual(calls.length, 1);

        const [url, options] = calls[0].arguments;
        assert.strictEqual(url, 'https://test-app.base44.app/api/gateway');
        assert.strictEqual(options.method, 'POST');
        assert.strictEqual(options.headers.api_key, 'test-api-key');

        const body = JSON.parse(options.body);
        assert.strictEqual(body.module, 'functions');
        assert.strictEqual(body.method, 'invoke');
        assert.strictEqual(body.args[0], 'testFunc');
        assert.deepStrictEqual(body.args[1], { foo: 1 });
        assert.strictEqual(body.useServiceRole, true);
    });

    it('handles gateway failure', async () => {
        // Mock fetch failure
        globalThis.fetch = mock.fn(async () => {
            return {
                ok: false,
                status: 500,
                statusText: 'Internal Server Error',
                text: async () => 'Something went wrong'
            };
        });

        const { callGateway } = await import('../src/core/utils/gateway-client.js?cachebust=3');

        await assert.rejects(async () => {
            await callGateway('testFunc');
        }, /Gateway request failed: 500 Internal Server Error/);
    });

    it('handles logical error from gateway', async () => {
        // Mock logical error (success: false)
        globalThis.fetch = mock.fn(async () => {
            return {
                ok: true,
                json: async () => ({
                    success: false,
                    error: 'Function execution failed'
                })
            };
        });

        const { callGateway } = await import('../src/core/utils/gateway-client.js?cachebust=4');

        await assert.rejects(async () => {
            await callGateway('testFunc');
        }, /Function execution failed/);
    });
});
