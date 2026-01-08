/**
 * Tests for Analyzer classes
 * 
 * Unit tests using mock data (no DB connection required).
 * 
 * Run: node --test cli/tests/analyzers.test.js
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SchemaAnalyzer } from '../src/cli/analyzers/schema.js';
import { QualityAnalyzer } from '../src/cli/analyzers/quality.js';
import { DistinctAnalyzer } from '../src/cli/analyzers/distinct.js';
import { SizeAnalyzer } from '../src/cli/analyzers/size.js';
import { LengthAnalyzer } from '../src/cli/analyzers/length.js';

// Mock data for testing
const mockRecords = [
    {
        id: '1',
        title_en: 'First Update',
        priority: 5,
        status: 'published',
        content: 'This is the content of the first update.',
        created_date: '2024-01-01',
        tags: ['api', 'github'],
    },
    {
        id: '2',
        title_en: null,
        priority: 3,
        status: 'draft',
        content: '',
        created_date: '2024-01-15',
        tags: [],
    },
    {
        id: '3',
        title_en: 'Third Update',
        priority: 8,
        status: 'published',
        content: 'Short.',
        created_date: '2024-01-10',
        tags: null,
    },
];

describe('SchemaAnalyzer', () => {
    const analyzer = new SchemaAnalyzer();

    it('has correct name and description', () => {
        assert.strictEqual(analyzer.name, 'schema');
        assert.ok(analyzer.description.includes('schema'));
    });

    it('returns totalRecords and totalFields', async () => {
        const result = await analyzer.run(mockRecords);
        assert.strictEqual(result.totalRecords, 3);
        assert.ok(result.totalFields > 0);
    });

    it('discovers all fields', async () => {
        const result = await analyzer.run(mockRecords);
        const fieldNames = result.schema.map(s => s.field);
        assert.ok(fieldNames.includes('id'));
        assert.ok(fieldNames.includes('title_en'));
        assert.ok(fieldNames.includes('priority'));
    });

    it('detects field types', async () => {
        const result = await analyzer.run(mockRecords);
        const priorityField = result.schema.find(s => s.field === 'priority');
        assert.ok(priorityField.types.includes('number'));
    });

    it('collects sample values', async () => {
        const result = await analyzer.run(mockRecords);
        const idField = result.schema.find(s => s.field === 'id');
        assert.ok(idField.samples.length > 0);
    });

    it('handles empty records array', async () => {
        const result = await analyzer.run([]);
        assert.strictEqual(result.totalRecords, 0);
        assert.strictEqual(result.totalFields, 0);
    });
});

describe('QualityAnalyzer', () => {
    const analyzer = new QualityAnalyzer();

    it('has correct name and description', () => {
        assert.strictEqual(analyzer.name, 'quality');
        assert.ok(analyzer.description.includes('quality'));
    });

    it('returns totalRecords and totalFields', async () => {
        const result = await analyzer.run(mockRecords);
        assert.strictEqual(result.totalRecords, 3);
        assert.ok(result.totalFields > 0);
    });

    it('calculates fill rates correctly', async () => {
        const result = await analyzer.run(mockRecords);
        const idField = result.fields.find(f => f.field === 'id');
        assert.strictEqual(idField.fillRate, '100%'); // All IDs are filled
    });

    it('counts nulls correctly', async () => {
        const result = await analyzer.run(mockRecords);
        const titleField = result.fields.find(f => f.field === 'title_en');
        assert.strictEqual(titleField.null, 1); // One null title
    });

    it('sorts by fill rate ascending (worst first)', async () => {
        const result = await analyzer.run(mockRecords);
        const rates = result.fields.map(f => parseInt(f.fillRate));
        for (let i = 1; i < rates.length; i++) {
            assert.ok(rates[i] >= rates[i - 1]);
        }
    });

    it('handles empty records array', async () => {
        const result = await analyzer.run([]);
        assert.strictEqual(result.totalRecords, 0);
        assert.strictEqual(result.totalFields, 0);
    });
});

describe('DistinctAnalyzer', () => {
    const analyzer = new DistinctAnalyzer();

    it('has correct name and description', () => {
        assert.strictEqual(analyzer.name, 'distinct');
        assert.ok(analyzer.description.includes('unique'));
    });

    it('returns error when field not specified', async () => {
        const result = await analyzer.run(mockRecords, {});
        assert.ok(result.error);
        assert.ok(result.error.includes('--field'));
    });

    it('counts unique values', async () => {
        const result = await analyzer.run(mockRecords, { field: 'status' });
        assert.strictEqual(result.uniqueValues, 2); // 'published' and 'draft'
    });

    it('returns value counts sorted by frequency', async () => {
        const result = await analyzer.run(mockRecords, { field: 'status' });
        assert.ok(result.values[0].count >= result.values[1].count);
    });

    it('counts nulls separately', async () => {
        const result = await analyzer.run(mockRecords, { field: 'tags' });
        assert.strictEqual(result.nullCount, 1);
    });

    it('handles empty records array', async () => {
        const result = await analyzer.run([], { field: 'status' });
        assert.strictEqual(result.totalRecords, 0);
        assert.strictEqual(result.uniqueValues, 0);
    });
});

describe('SizeAnalyzer', () => {
    const analyzer = new SizeAnalyzer();

    it('has correct name', () => {
        assert.strictEqual(analyzer.name, 'size');
    });

    it('calculates total size per record', async () => {
        const result = await analyzer.run(mockRecords);
        assert.ok(result.topFields);
        assert.ok(result.topFields.length > 0);
    });

    it('includes field and totalSize in output', async () => {
        const result = await analyzer.run(mockRecords);
        const field = result.topFields[0];
        assert.ok(field.field);
        assert.ok(field.totalSize !== undefined);
    });

    it('handles empty records', async () => {
        const result = await analyzer.run([]);
        assert.strictEqual(result.topFields.length, 0);
    });
});

describe('LengthAnalyzer', () => {
    const analyzer = new LengthAnalyzer();

    it('has correct name', () => {
        assert.strictEqual(analyzer.name, 'length');
    });

    it('returns error when field not specified', async () => {
        const result = await analyzer.run(mockRecords, {});
        assert.ok(result.error);
        assert.ok(result.error.includes('--field'));
    });

    it('finds records below threshold (lt mode)', async () => {
        const result = await analyzer.run(mockRecords, {
            field: 'content',
            threshold: 20,
            mode: 'lt'
        });
        // 'Short.' has 6 chars, which is < 20
        assert.ok(result.matchingRecords);
        assert.ok(result.matchingRecords.some(r => r.id === '3'));
    });

    it('finds records above threshold (gt mode)', async () => {
        const result = await analyzer.run(mockRecords, {
            field: 'content',
            threshold: 10,
            mode: 'gt'
        });
        // First content is long
        assert.ok(result.matchingRecords);
        assert.ok(result.matchingRecords.some(r => r.id === '1'));
    });

    it('handles empty field values', async () => {
        const result = await analyzer.run(mockRecords, {
            field: 'content',
            threshold: 5,
            mode: 'lt'
        });
        // Empty string has length 0, which is < 5
        assert.ok(result.matchingRecords);
        assert.ok(result.matchingRecords.some(r => r.id === '2'));
    });
});
