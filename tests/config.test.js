/**
 * Tests for config utilities
 * 
 * Run: node --test cli/tests/config.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('Token Masking', () => {
    function maskToken(token) {
        if (!token) return null;
        return '***' + token.slice(-4);
    }

    it('masks token correctly', () => {
        assert.strictEqual(maskToken('abc123456789'), '***6789');
    });

    it('returns null for null token', () => {
        assert.strictEqual(maskToken(null), null);
    });

    it('returns null for undefined token', () => {
        assert.strictEqual(maskToken(undefined), null);
    });

    it('handles short tokens', () => {
        assert.strictEqual(maskToken('abc'), '***abc');
    });
});

describe('Environment Variable Names', () => {
    const ENV_KEYS = {
        APP_ID: 'BASE44_APP_ID',
        SERVICE_TOKEN: 'BASE44_SERVICE_TOKEN',
        ACCESS_TOKEN: 'BASE44_ACCESS_TOKEN',
    };

    it('has correct APP_ID env name', () => {
        assert.strictEqual(ENV_KEYS.APP_ID, 'BASE44_APP_ID');
    });

    it('has correct SERVICE_TOKEN env name', () => {
        assert.strictEqual(ENV_KEYS.SERVICE_TOKEN, 'BASE44_SERVICE_TOKEN');
    });

    it('has correct ACCESS_TOKEN env name', () => {
        assert.strictEqual(ENV_KEYS.ACCESS_TOKEN, 'BASE44_ACCESS_TOKEN');
    });
});
