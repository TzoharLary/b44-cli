/**
 * Tests for output formatting utilities
 * 
 * Run: node --test cli/tests/output.test.js
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'fs';
import path from 'path';

// Mock chalk to avoid ANSI codes in tests
const mockChalk = {
    bold: (s) => s,
    dim: (s) => s,
    green: (s) => s,
    red: (s) => s,
    yellow: (s) => s,
    blue: (s) => s,
};

// Test the pure logic without actual console output
describe('Output Formatting Logic', () => {
    describe('formatAsIds', () => {
        function formatAsIds(data) {
            if (!Array.isArray(data)) {
                return data?.id || '';
            }
            return data.map(r => r.id).join('\n');
        }

        it('extracts IDs from array of records', () => {
            const data = [{ id: '1' }, { id: '2' }, { id: '3' }];
            const result = formatAsIds(data);
            assert.strictEqual(result, '1\n2\n3');
        });

        it('returns single ID from object', () => {
            const result = formatAsIds({ id: 'single' });
            assert.strictEqual(result, 'single');
        });

        it('returns empty string for null', () => {
            const result = formatAsIds(null);
            assert.strictEqual(result, '');
        });

        it('returns empty string for object without id', () => {
            const result = formatAsIds({ name: 'test' });
            assert.strictEqual(result, '');
        });
    });

    describe('formatAsTable', () => {
        function formatAsTable(data) {
            if (!Array.isArray(data) || data.length === 0) {
                return 'No data';
            }
            const keys = Object.keys(data[0]).slice(0, 5);
            return { keys, rowCount: data.length };
        }

        it('returns "No data" for empty array', () => {
            const result = formatAsTable([]);
            assert.strictEqual(result, 'No data');
        });

        it('returns "No data" for non-array', () => {
            const result = formatAsTable(null);
            assert.strictEqual(result, 'No data');
        });

        it('limits to first 5 columns', () => {
            const data = [{ a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7 }];
            const result = formatAsTable(data);
            assert.strictEqual(result.keys.length, 5);
        });
    });

    describe('JSON formatting', () => {
        it('produces valid JSON string', () => {
            const data = { id: '1', name: 'Test' };
            const output = JSON.stringify(data, null, 2);
            const parsed = JSON.parse(output);
            assert.deepStrictEqual(parsed, data);
        });

        it('handles nested objects', () => {
            const data = { id: '1', meta: { status: 'ok' } };
            const output = JSON.stringify(data, null, 2);
            const parsed = JSON.parse(output);
            assert.strictEqual(parsed.meta.status, 'ok');
        });

        it('handles arrays', () => {
            const data = [{ id: '1' }, { id: '2' }];
            const output = JSON.stringify(data, null, 2);
            const parsed = JSON.parse(output);
            assert.strictEqual(parsed.length, 2);
        });
    });
});

describe('File Saving Logic', () => {
    const testDir = '/tmp/cli-test-output';
    const testFile = path.join(testDir, 'test-output.json');

    before(() => {
        if (!fs.existsSync(testDir)) {
            fs.mkdirSync(testDir, { recursive: true });
        }
    });

    after(() => {
        if (fs.existsSync(testFile)) {
            fs.unlinkSync(testFile);
        }
    });

    it('saves JSON to file correctly', () => {
        const data = { id: '1', name: 'Test' };
        const jsonOutput = JSON.stringify(data, null, 2);
        fs.writeFileSync(testFile, jsonOutput, 'utf8');

        const saved = fs.readFileSync(testFile, 'utf8');
        const parsed = JSON.parse(saved);
        assert.deepStrictEqual(parsed, data);
    });

    it('overwrites existing file', () => {
        const data1 = { version: 1 };
        const data2 = { version: 2 };

        fs.writeFileSync(testFile, JSON.stringify(data1), 'utf8');
        fs.writeFileSync(testFile, JSON.stringify(data2), 'utf8');

        const saved = JSON.parse(fs.readFileSync(testFile, 'utf8'));
        assert.strictEqual(saved.version, 2);
    });
});
