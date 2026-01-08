/**
 * Tests for transformer utilities
 * 
 * Run: node --test cli/tests/transformer.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
    transformRecord,
    parseTransformSpec,
    createTransformer,
    transformRecords,
    validateTransformSpec
} from '../src/cli/utils/transformer.js';

describe('parseTransformSpec', () => {
    it('parses simple field selection', () => {
        const result = parseTransformSpec('id,title,status');
        assert.deepStrictEqual(result.select, ['id', 'title', 'status']);
        assert.deepStrictEqual(result.rename, {});
        assert.deepStrictEqual(result.drop, []);
    });

    it('parses field rename', () => {
        const result = parseTransformSpec('id,title_en:title');
        assert.deepStrictEqual(result.select, ['id', 'title_en']);
        assert.deepStrictEqual(result.rename, { 'title_en': 'title' });
    });

    it('parses drop fields', () => {
        const result = parseTransformSpec('*,!raw_html,!blob');
        assert.strictEqual(result.select, null); // includeAll
        assert.deepStrictEqual(result.drop, ['raw_html', 'blob']);
    });

    it('parses mixed spec', () => {
        const result = parseTransformSpec('id,title_en:title,!raw');
        assert.deepStrictEqual(result.select, ['id', 'title_en']);
        assert.deepStrictEqual(result.rename, { 'title_en': 'title' });
        assert.deepStrictEqual(result.drop, ['raw']);
    });

    it('returns null select for empty spec', () => {
        const result = parseTransformSpec('');
        assert.strictEqual(result.select, null);
    });
});

describe('transformRecord', () => {
    const record = {
        id: '123',
        title_en: 'Test Title',
        title_he: 'כותרת',
        raw_html: '<p>content</p>',
        priority: 5,
    };

    it('selects specified fields', () => {
        const result = transformRecord(record, { select: ['id', 'title_en'] });
        assert.deepStrictEqual(Object.keys(result), ['id', 'title_en']);
    });

    it('renames fields', () => {
        const result = transformRecord(record, {
            select: ['id', 'title_en'],
            rename: { 'title_en': 'title' }
        });
        assert.strictEqual(result.title, 'Test Title');
        assert.strictEqual(result.title_en, undefined);
    });

    it('drops fields', () => {
        const result = transformRecord(record, { drop: ['raw_html'] });
        assert.strictEqual(result.raw_html, undefined);
        assert.strictEqual(result.id, '123');
    });

    it('applies defaults for missing fields', () => {
        const result = transformRecord(record, {
            defaults: { missing_field: 'default_value' }
        });
        assert.strictEqual(result.missing_field, 'default_value');
    });

    it('applies defaults for null fields', () => {
        const recordWithNull = { ...record, nullField: null };
        const result = transformRecord(recordWithNull, {
            defaults: { nullField: 'filled' }
        });
        assert.strictEqual(result.nullField, 'filled');
    });

    it('adds computed fields', () => {
        const result = transformRecord(record, {
            compute: {
                titleLength: (r) => r.title_en.length
            }
        });
        assert.strictEqual(result.titleLength, 10);
    });

    it('handles compute errors gracefully', () => {
        const result = transformRecord(record, {
            compute: {
                broken: () => { throw new Error('test'); }
            }
        });
        assert.strictEqual(result.broken, null);
    });
});

describe('createTransformer', () => {
    it('creates a reusable transform function', () => {
        const transform = createTransformer('id,title_en:title');
        const result = transform({ id: '1', title_en: 'Test', other: 'ignored' });
        assert.strictEqual(result.id, '1');
        assert.strictEqual(result.title, 'Test');
        assert.strictEqual(result.other, undefined);
    });
});

describe('transformRecords', () => {
    const records = [
        { id: '1', name: 'One', extra: 'x' },
        { id: '2', name: 'Two', extra: 'y' },
    ];

    it('transforms array of records', () => {
        const result = transformRecords(records, 'id,name');
        assert.strictEqual(result.length, 2);
        assert.deepStrictEqual(Object.keys(result[0]), ['id', 'name']);
    });

    it('accepts spec object', () => {
        const result = transformRecords(records, { select: ['id'] });
        assert.deepStrictEqual(Object.keys(result[0]), ['id']);
    });
});

describe('validateTransformSpec', () => {
    const sampleRecord = {
        id: '1',
        title_en: 'Test',
        priority: 5,
    };

    it('validates existing fields', () => {
        const result = validateTransformSpec(sampleRecord, 'id,title_en');
        assert.strictEqual(result.valid, true);
        assert.strictEqual(result.warnings.length, 0);
    });

    it('warns about missing select fields', () => {
        const result = validateTransformSpec(sampleRecord, 'id,nonexistent');
        assert.strictEqual(result.valid, false);
        assert.ok(result.warnings.some(w => w.includes('nonexistent')));
    });

    it('warns about missing rename source fields', () => {
        const result = validateTransformSpec(sampleRecord, 'missing_field:new_name');
        assert.strictEqual(result.valid, false);
        assert.ok(result.warnings.some(w => w.includes('missing_field')));
    });

    it('warns about drop fields not in record', () => {
        const result = validateTransformSpec(sampleRecord, '*,!nonexistent');
        assert.strictEqual(result.valid, false);
        assert.ok(result.warnings.some(w => w.includes('nonexistent')));
    });
});
