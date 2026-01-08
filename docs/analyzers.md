# 📊 Base44 CLI Analyzers Guide

This guide details the various analysis capabilities available in the `b44cli analyze` command.
Each analyzer is designed to provide different insights into your data.

## General Usage

```bash
b44cli analyze -e <EntityName> <AnalyzerType> [options]
```

---

## 1. Size Analyzer (`size`)

Analyzes the data size (in bytes) for each field. Useful for identifying "heavy" fields that inflate the database.

*   **Input:** Scans all fields in records.
*   **Output:** List of fields ranked by total size.
*   **Output Data:**
    *   `rank`: Field ranking (1 = heaviest).
    *   `totalSize`: Total characters/bytes occupied by the field across all scanned records.
    *   `avgSize`: Average size per record.
    *   `fillRate`: Percentage of records where the field exists.

**Example:**
```bash
b44cli analyze -e Posts size
```

---

## 2. Quality Analyzer (`quality`)

Checks data quality and completeness. Helps identify empty or inconsistent fields.

*   **Input:** Scans all fields.
*   **Output:** List of fields sorted by fill rate (from worst to best).
*   **Output Data:**
    *   `filled`: Number of records with valid values.
    *   `empty`: Number of records with empty values (empty string / empty object).
    *   `null`: Number of records where the field is `null` or `undefined`.
    *   `fillRate`: Percentage of valid records.
    *   `types`: Data types found in the field (e.g., `string, null`).

**Example:**
```bash
b44cli analyze -e Users quality
```

---

## 3. Schema Analyzer (`schema`)

Maps the actual data structure (Schema Discovery).

*   **Input:** Scans all fields.
*   **Output:** Alphabetical list of fields and their types.
*   **Output Data:**
    *   `field`: Field name.
    *   `type`: Data type (e.g., `string`, `boolean`, `number`, `array`). If there are mixed values, it will display e.g., `string | number`.

**Example:**
```bash
b44cli analyze -e Products schema
```

---

## 4. Length Analyzer (`length`)

Checks the content length of a **specific field**. Useful for finding outliers (texts that are too long or too short).

*   **Required flags:** `--field <name>`
*   **Optional flags:**
    *   `--threshold <n>`: Length threshold (default: 100).
    *   `--mode <lt|gt>`: Comparison mode - less than (`lt`) or greater than (`gt`).
*   **Output:** Length statistics and list of records meeting the condition.
*   **Output Data:**
    *   `min/max/avg`: General length data.
    *   `matchingCount`: Number of records found matching the threshold.
    *   `matchingRecords`: List of IDs and their lengths, including a preview of the content.

**Example (finding titles longer than 50 characters):**
```bash
b44cli analyze -e Articles length --field title --threshold 50 --mode gt
```

---

## 5. Distinct Analyzer (`distinct`)

Counts unique values in a **specific field**. Useful for understanding the distribution of categories or statuses.

*   **Required flags:** `--field <name>`
*   **Output:** List of most common values.
*   **Output Data:**
    *   `uniqueValues`: Total number of different values found.
    *   `nullCount`: Number of times null appeared.
    *   `values`: Table of the value (`value`) and its occurrence count (`count`), ranked from most common to rare.

**Example (checking status distribution):**
```bash
b44cli analyze -e Orders distinct --field status
```
