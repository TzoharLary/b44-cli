<div align="center">

# 📊 Data Analyzers

### Deep Insights Into Your Base44 Data

<br>

[![Schema](https://img.shields.io/badge/Schema-Structure-22c55e?style=for-the-badge)](#-schema-analyzer)
[![Quality](https://img.shields.io/badge/Quality-Completeness-3b82f6?style=for-the-badge)](#-quality-analyzer)
[![Size](https://img.shields.io/badge/Size-Storage-f59e0b?style=for-the-badge)](#-size-analyzer)
[![Length](https://img.shields.io/badge/Length-Fields-8b5cf6?style=for-the-badge)](#-length-analyzer)
[![Distinct](https://img.shields.io/badge/Distinct-Values-ef4444?style=for-the-badge)](#-distinct-analyzer)

---

</div>

<br>

The `analyze` command provides powerful data analysis tools to understand your entities' structure, quality, and content.

<br>

## 🚀 Quick Start

```bash
# Analyze entity schema
b44cli analyze -e Updates schema

# Check data quality
b44cli analyze -e Products quality

# List all available analyzers
b44cli analyzers
```

<br>

## 📋 Common Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-e, --entity` | Entity name (required) | — |
| `-l, --limit` | Max records to analyze | `500` |
| `--top` | Number of top results to show | `10` |
| `-o, --output` | Output format: `json`, `table` | `json` |
| `--save` | Save output to file | — |

<br>

---

## 🔬 Schema Analyzer

Inspects the structure of your entity, showing all fields with their types and sample values.

<br>

### Usage

```bash
b44cli analyze -e <Entity> schema
```

<br>

### Example Output

```json
{
  "entityName": "Products",
  "recordCount": 150,
  "fields": [
    {
      "name": "id",
      "type": "string",
      "nullable": false,
      "sample": "prod-abc123"
    },
    {
      "name": "title",
      "type": "string",
      "nullable": false,
      "sample": "Premium Widget"
    },
    {
      "name": "price",
      "type": "number",
      "nullable": true,
      "sample": 29.99
    },
    {
      "name": "tags",
      "type": "array",
      "nullable": true,
      "sample": ["electronics", "sale"]
    }
  ]
}
```

<br>

### Use Cases

- 🔍 Discover available fields before querying
- 📝 Document your data model
- 🐛 Debug unexpected data types

<br>

---

## ✅ Quality Analyzer

Measures data completeness by checking for null/empty values in each field.

<br>

### Usage

```bash
b44cli analyze -e <Entity> quality
```

<br>

### Example Output

```json
{
  "entityName": "Users",
  "recordCount": 500,
  "fields": [
    {
      "name": "email",
      "filled": 500,
      "empty": 0,
      "fillRate": "100%"
    },
    {
      "name": "phone",
      "filled": 423,
      "empty": 77,
      "fillRate": "84.6%"
    },
    {
      "name": "avatar_url",
      "filled": 156,
      "empty": 344,
      "fillRate": "31.2%"
    }
  ]
}
```

<br>

### Use Cases

- 📊 Identify incomplete records
- 🎯 Prioritize data cleanup efforts
- 📈 Track data quality over time

<br>

---

## 📦 Size Analyzer

Calculates the storage size of each field across all records.

<br>

### Usage

```bash
b44cli analyze -e <Entity> size
```

<br>

### Example Output

```json
{
  "entityName": "Articles",
  "recordCount": 200,
  "totalSize": "4.2 MB",
  "fields": [
    {
      "name": "content",
      "totalSize": "3.8 MB",
      "avgSize": "19 KB",
      "percentage": "90.5%"
    },
    {
      "name": "summary",
      "totalSize": "245 KB",
      "avgSize": "1.2 KB",
      "percentage": "5.8%"
    }
  ]
}
```

<br>

### Use Cases

- 💾 Identify storage-heavy fields
- 🧹 Find candidates for cleanup
- 📉 Optimize data transfer

<br>

---

## 📏 Length Analyzer

Finds records with field values above or below a specified length threshold.

<br>

### Usage

```bash
b44cli analyze -e <Entity> length --field <fieldName> --threshold <n> --mode <lt|gt>
```

<br>

### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `--field` | Field name to analyze (required) | — |
| `--threshold` | Character length threshold | `100` |
| `--mode` | Comparison mode: `lt` (less than) or `gt` (greater than) | `lt` |
| `--top` | Number of results to return | `10` |

<br>

### Examples

```bash
# Find articles with short descriptions (< 50 chars)
b44cli analyze -e Articles length --field description --threshold 50 --mode lt

# Find products with long titles (> 100 chars)
b44cli analyze -e Products length --field title --threshold 100 --mode gt
```

<br>

### Use Cases

- 📝 Find records needing content expansion
- ✂️ Identify overly long values that may need truncation
- 🔍 Quality assurance checks

<br>

---

## 🎯 Distinct Analyzer

Shows unique values for a specific field with their occurrence counts.

<br>

### Usage

```bash
b44cli analyze -e <Entity> distinct --field <fieldName>
```

<br>

### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `--field` | Field name to analyze (required) | — |
| `--top` | Number of top values to show | `10` |

<br>

### Example

```bash
b44cli analyze -e Orders distinct --field status --top 5
```

<br>

### Example Output

```json
{
  "entityName": "Orders",
  "field": "status",
  "distinctCount": 5,
  "values": [
    { "value": "completed", "count": 1250, "percentage": "62.5%" },
    { "value": "pending", "count": 450, "percentage": "22.5%" },
    { "value": "cancelled", "count": 200, "percentage": "10.0%" },
    { "value": "refunded", "count": 80, "percentage": "4.0%" },
    { "value": "processing", "count": 20, "percentage": "1.0%" }
  ]
}
```

<br>

### Use Cases

- 📊 Distribution analysis
- 🏷️ Discover all category/status values
- 🔍 Find unexpected or invalid values

<br>

---

## 📋 List All Analyzers

To see all available analyzers with descriptions:

```bash
b44cli analyzers
```

<br>

**Output:**

```
📊 Available Analyzers:

   schema       Inspect entity structure and field types
   quality      Measure data completeness per field
   size         Calculate storage size by field
   length       Find records by field value length
   distinct     Show unique values with counts
```

<br>

---

<div align="center">

**[← Data Management](data-management.md)** • **[Automation →](automation.md)**

</div>
