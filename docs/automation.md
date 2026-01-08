<div align="center">

# ⚡ Automation

### Pipelines, Functions & Integrations

<br>

[![Pipe](https://img.shields.io/badge/Pipe-Transform-22c55e?style=for-the-badge)](#-pipe-command)
[![Functions](https://img.shields.io/badge/Func-Backend-3b82f6?style=for-the-badge)](#-functions)
[![Integrations](https://img.shields.io/badge/Int-Services-f59e0b?style=for-the-badge)](#-integrations)
[![Connectors](https://img.shields.io/badge/Conn-OAuth-8b5cf6?style=for-the-badge)](#-connectors)

---

</div>

<br>

Advanced automation capabilities for data transformation, backend logic, and external service integration.

<br>

---

## 🔄 Pipe Command

The `pipe` command enables powerful ETL (Extract, Transform, Load) workflows.

<br>

### Basic Syntax

```bash
b44cli pipe -e <SourceEntity> [options]
```

<br>

### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-e, --entity` | Source entity name (required) | — |
| `-t, --transform` | Transform specification | — |
| `-f, --filter` | Filter expression | — |
| `-l, --limit` | Max records to process | `500` |
| `--skip` | Records to skip | `0` |
| `--target` | Target entity for writing | — |
| `--target-action` | Action: `create`, `upsert` | `create` |
| `--target-key-field` | Key field for upsert | — |
| `--skip-non-null` | Skip non-null fields in upsert | `false` |
| `--batch-size` | Batch size for writes | `100` |
| `--dry-run` | Preview mode (no writes) | `false` |
| `--save` | Save output to file | — |
| `-o, --output` | Output format | `json` |

<br>

### Transform Specification

The transform spec defines field mappings:

| Pattern | Description |
|:--------|:------------|
| `field` | Keep field as-is |
| `old:new` | Rename field `old` to `new` |
| `!field` | Exclude field |

<br>

### Examples

<details open>
<summary><strong>🔄 Simple Field Selection</strong></summary>

```bash
# Select only id and title fields
b44cli pipe -e Articles -t "id,title"
```

</details>

<details>
<summary><strong>✏️ Rename Fields</strong></summary>

```bash
# Rename title_en to title, and exclude raw_html
b44cli pipe -e Articles -t "id,title_en:title,!raw_html"
```

</details>

<details>
<summary><strong>➡️ Copy to Another Entity</strong></summary>

```bash
# Copy filtered data to new entity
b44cli pipe -e OldProducts -f '{"active": true}' --target NewProducts --target-action create
```

</details>

<details>
<summary><strong>🔁 Upsert with Key</strong></summary>

```bash
# Upsert by external_id
b44cli pipe -e ImportData --target Products --target-action upsert --target-key-field "external_id"
```

</details>

<details>
<summary><strong>👀 Dry Run (Preview)</strong></summary>

```bash
# See what would be created without actually creating
b44cli pipe -e Source --target Destination --dry-run
```

</details>

<br>

> [!TIP]
> Always use `--dry-run` first when writing to a target entity to preview the results.

<br>

---

## ⚙️ Functions

Invoke backend cloud functions defined in your Base44 application.

<br>

### Basic Syntax

```bash
b44cli func <functionName> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-d, --data` | JSON data to pass to the function |
| `--data-file` | Path to JSON file with data |
| `-o, --output` | Output format: `json`, `table` |
| `--save` | Save output to file |

<br>

### Examples

```bash
# Invoke function with no arguments
b44cli func generateDailyReport

# Pass data to function
b44cli func processOrder -d '{"orderId": "order-123", "action": "approve"}'

# Pass data from file
b44cli func bulkImport --data-file ./import-data.json

# Save result to file
b44cli func exportData --save ./export-result.json
```

<br>

---

## 🔌 Integrations

Call integration endpoints from external services (Gmail, OpenAI, etc.).

<br>

### Basic Syntax

```bash
b44cli int <package> <endpoint> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-d, --data` | JSON data for the endpoint |
| `--data-file` | Path to JSON file with data |
| `-o, --output` | Output format |
| `--save` | Save output to file |

**InvokeLLM-specific options:**

| Option | Description |
|:-------|:------------|
| `--internet` | Add context from internet search |
| `--json-schema` | JSON schema for structured response |
| `--file-urls` | Comma-separated file URLs for processing |

<br>

### Examples

<details open>
<summary><strong>🤖 Invoke LLM</strong></summary>

```bash
# Simple prompt
b44cli int core InvokeLLM -d '{"prompt": "Summarize the benefits of CLI tools"}'

# With internet context
b44cli int core InvokeLLM -d '{"prompt": "What are the latest Node.js features?"}' --internet

# With structured JSON output
b44cli int core InvokeLLM -d '{"prompt": "Extract key points from this text"}' \
  --json-schema '{"type": "object", "properties": {"points": {"type": "array", "items": {"type": "string"}}}}'
```

</details>

<details>
<summary><strong>📧 Send Email (Gmail)</strong></summary>

```bash
b44cli int Gmail sendEmail -d '{
  "to": "recipient@example.com",
  "subject": "Hello from CLI",
  "body": "This is a test email sent from Base44 CLI"
}'
```

</details>

<details>
<summary><strong>📄 Process Document</strong></summary>

```bash
b44cli int core InvokeLLM -d '{"prompt": "Analyze this document"}' \
  --file-urls "https://example.com/document.pdf"
```

</details>

<br>

> [!NOTE]
> Available integrations depend on what's configured in your Base44 application settings.

<br>

---

## 🔗 Connectors

Get OAuth access tokens for connected services.

<br>

### Basic Syntax

```bash
b44cli conn <type>
```

<br>

### Supported Types

| Type | Service |
|:-----|:--------|
| `google` | Google APIs (Drive, Sheets, etc.) |
| `slack` | Slack API |
| `github` | GitHub API |

<br>

### Example

```bash
# Get Google OAuth token
b44cli conn google

# Output:
# {
#   "access_token": "ya29.a0AfH6...",
#   "expires_in": 3600
# }
```

<br>

> [!WARNING]
> Connector commands require the service to be connected in your Base44 application settings first.

<br>

---

<div align="center">

**[← Analyzers](analyzers.md)** • **[AI Agents →](ai-agents.md)**

</div>
