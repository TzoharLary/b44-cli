/**
 * Centralized Environment Loader for Base44 CLI
 * 
 * Ensures .env is loaded from the current directory or parent directory
 * before any other module attempts to read process.env.
 */

import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

/**
 * Load .env file from CWD or parent directory
 */
export function loadEnv() {
    const cwdEnv = path.resolve(process.cwd(), '.env');
    const parentEnv = path.resolve(process.cwd(), '..', '.env');

    if (fs.existsSync(cwdEnv)) {
        dotenv.config({ path: cwdEnv, quiet: true });
        return cwdEnv;
    } else if (fs.existsSync(parentEnv)) {
        dotenv.config({ path: parentEnv, quiet: true });
        return parentEnv;
    } else {
        dotenv.config({ quiet: true }); // Fallback to default
        return null;
    }
}

// Auto-load on import
loadEnv();
