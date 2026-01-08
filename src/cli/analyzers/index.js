/**
 * Analyzers Registry
 * 
 * Auto-registers all available analyzers.
 * Add new analyzers by importing and adding them to the registry.
 */

import sizeAnalyzer from './size.js';
import qualityAnalyzer from './quality.js';
import schemaAnalyzer from './schema.js';
import lengthAnalyzer from './length.js';
import distinctAnalyzer from './distinct.js';

// Registry of all available analyzers
const analyzers = {
    [sizeAnalyzer.name]: sizeAnalyzer,
    [qualityAnalyzer.name]: qualityAnalyzer,
    [schemaAnalyzer.name]: schemaAnalyzer,
    [lengthAnalyzer.name]: lengthAnalyzer,
    [distinctAnalyzer.name]: distinctAnalyzer,
};

export function getAnalyzer(name) {
    return analyzers[name] || null;
}

export function listAnalyzers() {
    return Object.values(analyzers).map(a => ({
        name: a.name,
        description: a.description,
    }));
}

export { analyzers };
