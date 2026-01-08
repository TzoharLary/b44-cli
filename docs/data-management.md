<div align="center">

# 🗃️ Data Management

### Full CRUD Operations for Base44 Entities

<br>

[![Query](https://img.shields.io/badge/Read-Query-22c55e?style=for-the-badge)](#-query-read)
[![Create](https://img.shields.io/badge/Create-New-3b82f6?style=for-the-badge)](#-create)
[![Update](https://img.shields.io/badge/Update-Edit-f59e0b?style=for-the-badge)](#️-update)
[![Delete](https://img.shields.io/badge/Delete-Remove-ef4444?style=for-the-badge)](#️-delete)

---

</div>

<br>

The CLI provides complete CRUD (Create, Read, Update, Delete) capabilities for managing entities in Base44.

<br>

## 📖 Query (Read)

The `query` command retrieves data with advanced filtering options.

<br>

### Basic Syntax

```bash
b44cli query -e <EntityName> [options]
```

<br>

### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-e, --entity` | Entity name (required) | — |
| `--id` | Get record(s) by ID (comma-separated) | — |
| `-f, --filter` | Filter expression (can be used multiple times) | — |
| `-s, --select` | Comma-separated list of fields to return | All |
| `-l, --limit` | Max records to return | `500` |
| `--skip` | Records to skip (pagination) | `0` |
| `--sort` | Sort field (prefix with `-` for descending) | `-created_date` |
| `-o, --output` | Output format: `json`, `table`, `ids` | `json` |
| `--or` | Use OR logic between filters | `false` |
| `--count` | Return only count | `false` |
| `--save` | Save output to file | — |

<br>

### Examples

<details open>
<summary><strong>📋 Basic Query</strong></summary>

```bash
# Get last 10 records as table
b44cli query -e Products -l 10 -o table

# Get 5 most recent updates
b44cli query -e Updates -l 5 --sort "-created_date"
```

</details>

<details>
<summary><strong>🔍 Filtering</strong></summary>

```bash
# Filter by field value
b44cli query -e Users --filter '{"status": "active"}'

# Multiple filters (AND logic)
b44cli query -e Orders --filter '{"status": "pending"}' --filter '{"amount": {"$gt": 100}}'

# Multiple filters (OR logic)
b44cli query -e Products --filter '{"category": "electronics"}' --filter '{"category": "books"}' --or
```

</details>

<details>
<summary><strong>🎯 Select Specific Fields</strong></summary>

```bash
# Return only id, title, and author
b44cli query -e Articles --select "id,title,author"
```

</details>

<details>
<summary><strong>🔑 Get by ID</strong></summary>

```bash
# Single ID
b44cli query -e Orders --id "order-12345"

# Multiple IDs
b44cli query -e Users --id "user-1,user-2,user-3"
```

</details>

<details>
<summary><strong>💾 Save to File</strong></summary>

```bash
b44cli query -e Logs --save ./output/logs.json
```

</details>

<br>

---

## ➕ Create

Create new records in an entity.

<br>

### Basic Syntax

```bash
b44cli create -e <EntityName> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-e, --entity` | Entity name (required) |
| `-d, --data` | JSON data for the record |
| `--data-file` | Path to JSON file with data |

<br>

### Examples

<details open>
<summary><strong>📝 Create from Inline JSON</strong></summary>

```bash
b44cli create -e Tasks -d '{"title": "New Task", "priority": 1, "status": "pending"}'
```

</details>

<details>
<summary><strong>📁 Create from File</strong></summary>

```bash
# Create new_user.json first:
# {"name": "John Doe", "email": "john@example.com", "role": "user"}

b44cli create -e Users --data-file ./new_user.json
```

</details>

<br>

> [!TIP]
> For bulk creation, use the `pipe` command with `--target` option. See [Automation](automation.md).

<br>

---

## ✏️ Update

Update an existing record by ID.

<br>

### Basic Syntax

```bash
b44cli update -e <EntityName> --id <RecordID> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-e, --entity` | Entity name (required) |
| `--id` | Record ID to update (required) |
| `-d, --data` | JSON data for update |
| `--data-file` | Path to JSON file with data |
| `--raw-file` | Path to raw text file |
| `--raw-field` | Field name for raw file content |
| `--convert-md` | Convert Markdown to HTML |

<br>

### Examples

<details open>
<summary><strong>📝 Update Single Field</strong></summary>

```bash
b44cli update -e Products --id "prod-1" -d '{"price": 99.99}'
```

</details>

<details>
<summary><strong>📝 Update Multiple Fields</strong></summary>

```bash
b44cli update -e Tasks --id "task-123" -d '{"status": "completed", "completed_date": "2024-01-15"}'
```

</details>

<details>
<summary><strong>📄 Update from Raw Text File</strong></summary>

```bash
# Update document body from a Markdown file
b44cli update -e Docs --id "doc-1" --raw-file ./content.md --raw-field "body"

# Convert Markdown to HTML before saving
b44cli update -e Articles --id "art-1" --raw-file ./article.md --raw-field "content" --convert-md
```

</details>

<br>

---

## 🗑️ Delete

Delete records from the database.

<br>

> [!WARNING]
> **Deletion is irreversible.** Always double-check your IDs and filters before deleting.

<br>

### Basic Syntax

```bash
b44cli delete -e <EntityName> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-e, --entity` | Entity name (required) |
| `--id` | Record ID to delete |
| `-f, --filter` | Filter expression for bulk delete |

<br>

### Examples

<details open>
<summary><strong>🗑️ Delete by ID</strong></summary>

```bash
b44cli delete -e Comments --id "c-123"
```

</details>

<details>
<summary><strong>🗑️ Bulk Delete by Filter</strong></summary>

```bash
# Delete all failed attempts
b44cli delete -e Logs --filter '{"status": "error"}'

# Delete old records
b44cli delete -e TempData --filter '{"created_date": {"$lt": "2024-01-01"}}'
```

</details>

<br>

> [!CAUTION]
> Bulk delete operations cannot be undone. Consider using `query` first to verify which records match your filter.

<br>

---

<div align="center">

**[← Getting Started](getting-started.md)** • **[Analyzers →](analyzers.md)**

</div>
