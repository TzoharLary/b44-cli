/**
 * Base Analyzer Interface
 * 
 * All analyzers must implement this interface:
 * - name: Unique identifier (used in CLI)
 * - description: Human-readable description
 * - run(records, options): Async function that returns analysis results
 */

export class BaseAnalyzer {
    constructor() {
        if (this.constructor === BaseAnalyzer) {
            throw new Error('BaseAnalyzer is abstract and cannot be instantiated directly');
        }
    }

    get name() {
        throw new Error('Analyzer must implement name getter');
    }

    get description() {
        throw new Error('Analyzer must implement description getter');
    }

    async run(records, options = {}) {
        throw new Error('Analyzer must implement run method');
    }

    // Utility: Calculate content size for any value
    getContentSize(value) {
        if (value === null || value === undefined) return 0;
        if (typeof value === 'string') return value.length;
        if (Array.isArray(value)) return value.length;
        if (typeof value === 'object') return JSON.stringify(value).length;
        return String(value).length;
    }

    // Utility: Check if value is empty
    isEmpty(value) {
        if (value === null || value === undefined) return true;
        if (typeof value === 'string') return value.trim() === '';
        if (Array.isArray(value)) return value.length === 0;
        if (typeof value === 'object') return Object.keys(value).length === 0;
        return false;
    }

    // Utility: Format number with commas
    formatNumber(num) {
        return num.toLocaleString();
    }
}
