/**
 * Tests for aggregation utilities
 * 
 * Run: node --test cli/tests/aggregations.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { runAggregation } from '../src/core/utils/aggregations.js';

describe('runAggregation', () => {
    const records = [
        { id: '1', priority: 5, created_date: '2024-01-01' },
        { id: '2', priority: 3, created_date: '2024-01-15' },
        { id: '3', priority: 8, created_date: '2024-01-10' },
        { id: '4', priority: null, created_date: '2024-01-20' },
    ];

    describe('count aggregation', () => {
        it('returns total count', () => {
            const result = runAggregation(records, 'count');
            assert.deepStrictEqual(result, { count: 4 });
        });

        it('returns 0 for empty array', () => {
            const result = runAggregation([], 'count');
            assert.deepStrictEqual(result, { count: 0 });
        });
    });

    describe('min aggregation', () => {
        it('returns minimum numeric value', () => {
            const result = runAggregation(records, 'min:priority');
            assert.deepStrictEqual(result, { min: 3, field: 'priority' });
        });

        it('returns minimum date value', () => {
            const result = runAggregation(records, 'min:created_date');
            assert.deepStrictEqual(result, { min: '2024-01-01', field: 'created_date' });
        });

        it('ignores null values', () => {
            const result = runAggregation(records, 'min:priority');
            assert.strictEqual(result.min, 3); // Not affected by null
        });

        it('returns error when field not specified', () => {
            const result = runAggregation(records, 'min');
            assert.ok(result.error);
            assert.ok(result.error.includes('requires field name'));
        });

        it('returns null for empty array', () => {
            const result = runAggregation([], 'min:priority');
            assert.deepStrictEqual(result, { min: null, field: 'priority' });
        });
    });

    describe('max aggregation', () => {
        it('returns maximum numeric value', () => {
            const result = runAggregation(records, 'max:priority');
            assert.deepStrictEqual(result, { max: 8, field: 'priority' });
        });

        it('returns maximum date value', () => {
            const result = runAggregation(records, 'max:created_date');
            assert.deepStrictEqual(result, { max: '2024-01-20', field: 'created_date' });
        });

        it('returns error when field not specified', () => {
            const result = runAggregation(records, 'max');
            assert.ok(result.error);
            assert.ok(result.error.includes('requires field name'));
        });
    });

    describe('unknown aggregation', () => {
        it('returns error for unknown operation', () => {
            const result = runAggregation(records, 'sum:priority');
            assert.ok(result.error);
            assert.ok(result.error.includes('Unknown aggregation'));
        });
    });

    describe('null handling', () => {
        it('returns null for null aggType', () => {
            const result = runAggregation(records, null);
            assert.strictEqual(result, null);
        });

        it('returns null for undefined aggType', () => {
            const result = runAggregation(records, undefined);
            assert.strictEqual(result, null);
        });
    });
});
