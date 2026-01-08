/**
 * Pipe Command
 * 
 * CLI wrapper that connects pipeline capabilities to command line.
 * This file is ONLY for:
 * - Parsing and validating CLI flags
 * - Connecting existing library functions
 * - Printing output to terminal
 * 
 * NO business logic here - all processing is in utils/pipeline.js
 */

import { runPipeline, previewPipeline, buildPipelineConfig } from '../utils/pipeline.js';
import { validateTransformSpec } from '../utils/transformer.js';
import { writeRecords, previewWrite } from '../adapters/db-writer.js';
import { formatOutput } from '../utils/output.js';


/**
 * Run the pipe command from CLI options.
 * CLI = parse flags + call libraries + print output
 * 
 * @param {Object} options - CLI options (already parsed)
 */
export async function runPipe(options) {
    // === SETUP DB (Gateway or Local) ===
    // === SETUP DB (Gateway) ===
    const { getGatewayDb } = await import('../../core/utils/gateway-client-thin.js');
    const db = getGatewayDb();

    // === VALIDATION (CLI responsibility) ===

    if (!options.entity) {
        throw new Error('--entity is required for --pipe');
    }

    const handler = db.entities[options.entity];
    if (!handler) {
        throw new Error(`Entity "${options.entity}" not found`);
    }

    let targetHandler;
    if (options.target) {
        targetHandler = db.entities[options.target];
        if (!targetHandler) {
            throw new Error(`Target entity "${options.target}" not found`);
        }
    }

    // === OPTIONAL: Validate transform spec ===

    if (options.transform) {
        try {
            const sample = await handler.list('-created_date', 1);
            const sampleRecord = Array.isArray(sample) ? sample[0] : sample?.items?.[0] || sample?.data?.[0];
            if (sampleRecord) {
                const validation = validateTransformSpec(sampleRecord, options.transform);
                if (!validation.valid) {
                    console.warn('Transform warnings:');
                    validation.warnings.forEach(w => console.warn('  - ' + w));
                }
            }
        } catch (e) {
            // Continue - validation is optional
        }
    }

    // === BUILD CONFIG ===

    const config = buildPipelineConfig(options);

    // Inject handler/db into config for runPipeline
    config.sourceHandler = handler;
    config.db = db; // Pass db for general usage if needed

    const isDryRun = options.dryRun || !options.target;

    // === PRINT CONFIGURATION ===

    printConfig(config, options.target, isDryRun);

    // === ADD PROGRESS HOOKS ===

    const startTime = Date.now();
    let lastProgressPrint = 0;

    config.hooks = {
        onBatchStart: (batchNum) => {
            // Silent - could add verbose mode later
        },
        onBatchEnd: (batchNum, count) => {
            // Silent - could add verbose mode later
        },
        onProgress: (processed, total) => {
            if (processed - lastProgressPrint >= 50 || processed === total) {
                const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
                const totalStr = total === 'unknown' ? '' : `/${total}`;
                console.log(`Progress: ${processed}${totalStr} records (${elapsed}s)`);
                lastProgressPrint = processed;
            }
        },
    };

    // === RUN PIPELINE ===

    try {
        const { records, stats } = await runPipeline(config);

        // === PRINT RESULTS ===

        printStats(stats);

        // === HANDLE OUTPUT ===

        if (isDryRun) {
            // Dry-run: show preview, optionally save to file
            if (options.target) {
                const preview = previewWrite(options.target, records);
                printDryRunPreview(preview);
            }

            if (options.savePath) {
                formatOutput(records, 'json', options.savePath);
            } else if (records.length <= 10) {
                console.log('\nOutput preview:');
                console.log(JSON.stringify(records, null, 2));
            } else {
                console.log(`\n(${records.length} records processed - use --save to export)`);
            }
        } else {
            // Execute: write to target
            if (options.target) {
                console.log(`\nWriting ${records.length} records to ${options.target}...`);

                const writeResult = await writeRecords(options.target, records, {
                    action: options.targetAction || 'create',
                    keyField: options.targetKeyField,
                    skipNonNull: options.skipNonNull,
                    handler: targetHandler,
                    db: db, // Pass db/handler to writer
                    onProgress: (done, total) => {
                        if (done % 50 === 0 || done === total) {
                            console.log(`Written: ${done}/${total}`);
                        }
                    },
                });

                printWriteResults(writeResult);
            }

            if (options.savePath) {
                formatOutput(records, 'json', options.savePath);
            }
        }

        return { records, stats };

    } catch (err) {
        throw new Error(`Pipeline failed: ${err.message}`);
    }
}

// === PRINT HELPERS (CLI only) ===

function printConfig(config, target, isDryRun) {
    console.log('');
    console.log('='.repeat(60));
    console.log('Pipeline Configuration');
    console.log('='.repeat(60));
    console.log(`Source:      ${config.source.entity}`);
    console.log(`Limit:       ${config.source.limit || 'all'}`);
    console.log(`Batch Size:  ${config.source.batchSize}`);
    if (config.source.filters.length > 0) {
        console.log(`Filters:     ${config.source.filters.join(', ')}`);
    }
    if (config.transform) {
        console.log(`Transform:   ${config.transform}`);
    }
    if (target) {
        console.log(`Target:      ${target}`);
    }
    console.log(`Mode:        ${isDryRun ? 'DRY-RUN (no writes)' : 'EXECUTE'}`);
    console.log(`Connection:  Gateway (Remote)`);
    console.log('='.repeat(60));
    console.log('');
}

function printStats(stats) {
    console.log('');
    console.log('='.repeat(60));
    console.log('Pipeline Results');
    console.log('='.repeat(60));
    console.log(`Records processed:   ${stats.processed}`);
    console.log(`Records transformed: ${stats.transformed}`);
    console.log(`Batches:             ${stats.batchCount}`);
    if (stats.errors.length > 0) {
        console.log(`Errors:              ${stats.errors.length}`);
    }
    console.log(`Duration:            ${(stats.durationMs / 1000).toFixed(2)}s`);
    console.log('='.repeat(60));
}

function printDryRunPreview(preview) {
    console.log('');
    console.log('--- DRY-RUN PREVIEW ---');
    console.log(`Would write ${preview.wouldWrite} records to ${preview.target}`);
    console.log(`Fields: ${preview.fieldNames.join(', ')}`);
    if (preview.sampleRecords.length > 0) {
        console.log('Sample (first record):');
        console.log(JSON.stringify(preview.sampleRecords[0], null, 2));
    }
}

function printWriteResults(result) {
    console.log('');
    console.log('--- WRITE RESULTS ---');
    console.log(`Written:  ${result.written}/${result.total}`);
    if (result.updated !== undefined && result.updated > 0) {
        console.log(`Updated:  ${result.updated}`);
    }
    if (result.skipped !== undefined && result.skipped > 0) {
        console.log(`Skipped:  ${result.skipped} (target already had values)`);
    }
    if (result.errors.length > 0) {
        console.log(`Errors:   ${result.errors.length}`);
        result.errors.slice(0, 5).forEach(e => {
            console.log(`  - ${e.recordId}: ${e.error}`);
        });
    }
    console.log(`Duration: ${(result.durationMs / 1000).toFixed(2)}s`);
}
