/**
 * Tests for filter utilities
 * 
 * Run: node --test cli/tests/filters.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { parseFilter, evaluateFilter, applyFilters, isEmpty, selectFields, categorizeFilters } from '../src/core/utils/filters.js';

describe('parseFilter', () => {
    it('parses simple field:value filter', () => {
        const result = parseFilter('status:published');
        assert.deepStrictEqual(result, { field: 'status', operator: 'published', value: '' });
    });

    it('parses empty filter', () => {
        const result = parseFilter('title:empty');
        assert.deepStrictEqual(result, { field: 'title', operator: 'empty', value: '' });
    });

    it('parses contains filter with value', () => {
        const result = parseFilter('title:contains:GitHub');
        assert.deepStrictEqual(result, { field: 'title', operator: 'contains', value: 'GitHub' });
    });

    it('parses comparison filter', () => {
        const result = parseFilter('priority:gt:5');
        assert.deepStrictEqual(result, { field: 'priority', operator: 'gt', value: '5' });
    });

    it('returns null for invalid filter', () => {
        const result = parseFilter('invalid');
        assert.strictEqual(result, null);
    });
});

describe('isEmpty', () => {
    it('returns true for null', () => {
        assert.strictEqual(isEmpty(null), true);
    });

    it('returns true for undefined', () => {
        assert.strictEqual(isEmpty(undefined), true);
    });

    it('returns true for empty string', () => {
        assert.strictEqual(isEmpty(''), true);
    });

    it('returns true for whitespace-only string', () => {
        assert.strictEqual(isEmpty('   '), true);
    });

    it('returns true for empty array', () => {
        assert.strictEqual(isEmpty([]), true);
    });

    it('returns false for non-empty string', () => {
        assert.strictEqual(isEmpty('hello'), false);
    });

    it('returns false for non-empty array', () => {
        assert.strictEqual(isEmpty([1, 2]), false);
    });

    it('returns false for number', () => {
        assert.strictEqual(isEmpty(0), false);
    });
});

describe('evaluateFilter', () => {
    const record = {
        status: 'published',
        title: 'GitHub Actions Update',
        priority: 5,
        content: null,
        tags: ['api', 'github'],
    };

    it('matches exact value', () => {
        const parsed = parseFilter('status:published');
        assert.strictEqual(evaluateFilter(record, parsed), true);
    });

    it('does not match different value', () => {
        const parsed = parseFilter('status:draft');
        assert.strictEqual(evaluateFilter(record, parsed), false);
    });

    it('matches empty field', () => {
        const parsed = parseFilter('content:empty');
        assert.strictEqual(evaluateFilter(record, parsed), true);
    });

    it('matches not_empty field', () => {
        const parsed = parseFilter('title:not_empty');
        assert.strictEqual(evaluateFilter(record, parsed), true);
    });

    it('matches contains (case-insensitive)', () => {
        const parsed = parseFilter('title:contains:github');
        assert.strictEqual(evaluateFilter(record, parsed), true);
    });

    it('matches gt comparison', () => {
        const parsed = parseFilter('priority:gt:3');
        assert.strictEqual(evaluateFilter(record, parsed), true);
    });

    it('matches lt comparison', () => {
        const parsed = parseFilter('priority:lt:10');
        assert.strictEqual(evaluateFilter(record, parsed), true);
    });

    it('returns true for null parsed filter', () => {
        assert.strictEqual(evaluateFilter(record, null), true);
    });
});

describe('applyFilters', () => {
    const records = [
        { id: '1', status: 'published', priority: 5 },
        { id: '2', status: 'draft', priority: 3 },
        { id: '3', status: 'published', priority: 8 },
    ];

    it('returns all records with no filters', () => {
        const result = applyFilters(records, []);
        assert.strictEqual(result.length, 3);
    });

    it('filters with single condition', () => {
        const result = applyFilters(records, ['status:published']);
        assert.strictEqual(result.length, 2);
        assert.deepStrictEqual(result.map(r => r.id), ['1', '3']);
    });

    it('filters with AND logic (default)', () => {
        const result = applyFilters(records, ['status:published', 'priority:gt:6']);
        assert.strictEqual(result.length, 1);
        assert.strictEqual(result[0].id, '3');
    });

    it('filters with OR logic', () => {
        const result = applyFilters(records, ['status:draft', 'priority:gt:6'], true);
        assert.strictEqual(result.length, 2);
        assert.deepStrictEqual(result.map(r => r.id), ['2', '3']);
    });
});

describe('selectFields', () => {
    const records = [
        { id: '1', title: 'One', description: 'First', priority: 1 },
        { id: '2', title: 'Two', description: 'Second', priority: 2 },
    ];

    it('returns all fields when no selection', () => {
        const result = selectFields(records, []);
        assert.strictEqual(Object.keys(result[0]).length, 4);
    });

    it('returns only selected fields', () => {
        const result = selectFields(records, ['id', 'title']);
        assert.deepStrictEqual(Object.keys(result[0]), ['id', 'title']);
        assert.strictEqual(result[0].id, '1');
        assert.strictEqual(result[0].title, 'One');
    });

    it('ignores non-existent fields', () => {
        const result = selectFields(records, ['id', 'nonexistent']);
        assert.deepStrictEqual(Object.keys(result[0]), ['id']);
    });
});

describe('categorizeFilters', () => {
    it('separates exact matches from complex filters', () => {
        const filters = ['status:published', 'priority:gt:5', 'title:contains:github'];
        const result = categorizeFilters(filters);

        assert.deepStrictEqual(result.serverQuery, { status: 'published' });
        assert.strictEqual(result.clientFilters.length, 2);
        assert.ok(result.clientFilters.includes('priority:gt:5'));
        assert.ok(result.clientFilters.includes('title:contains:github'));
    });

    it('returns empty results for no filters', () => {
        const result = categorizeFilters([]);
        assert.deepStrictEqual(result.serverQuery, {});
        assert.deepStrictEqual(result.clientFilters, []);

        const resultNull = categorizeFilters(null);
        assert.deepStrictEqual(resultNull.serverQuery, {});
        assert.deepStrictEqual(resultNull.clientFilters, []);
    });

    it('handles all exact matches', () => {
        const filters = ['status:published', 'type:article'];
        const result = categorizeFilters(filters);

        assert.deepStrictEqual(result.serverQuery, { status: 'published', type: 'article' });
        assert.strictEqual(result.clientFilters.length, 0);
    });

    it('handles all complex filters', () => {
        const filters = ['priority:gt:5', 'title:contains:github'];
        const result = categorizeFilters(filters);

        assert.deepStrictEqual(result.serverQuery, {});
        assert.strictEqual(result.clientFilters.length, 2);
    });
});
