<div align="center">

# 🤖 AI Agent Guide

### Instructions for AI Agents & LLMs

<br>

[![Mapping](https://img.shields.io/badge/Intent-Mapping-22c55e?style=for-the-badge)](#-command-mapping-intents)
[![Examples](https://img.shields.io/badge/Code-Examples-3b82f6?style=for-the-badge)](#-code-examples)
[![Best Practices](https://img.shields.io/badge/Best-Practices-f59e0b?style=for-the-badge)](#-best-practices)

---

</div>

<br>

This document provides explicit instructions for AI agents and LLMs interacting with the `b44cli` tool.

<br>

---

## 🗺️ Command Mapping (Intents)

Use this table to map user natural language requests to the correct CLI executable commands.

<br>

| User Intent / Keywords | **Exec Command** | **Explanation** |
|:---|:---|:---|
| **READ** / Get / Fetch / Find / Search / Look up / Show | `b44cli query` | The `query` command handles all read operations, including getting by ID. |
| **ANALYZE** / Inspect / Check Schema / Structure / Fields | `b44cli analyze` | Analyzes entity schema, data quality, or field statistics. |
| **CREATE** / Add / New / Insert / Generate / Make | `b44cli create` | Creates new records. Supports JSON strings or files. |
| **UPDATE** / Edit / Modify / Change / Patch / Set | `b44cli update` | Updates existing records by ID. |
| **DELETE** / Remove / Destroy / Clear / Drop | `b44cli delete` | Deletes records by ID or filter. |
| **TRANSFORM** / Pipe / Copy / Move / ETL | `b44cli pipe` | Data pipeline for transform and load operations. |
| **RUN** / Execute / Call / Invoke / Trigger | `b44cli func` | Invokes a backend cloud function. |
| **INTEGRATE** / LLM / AI / Email / External | `b44cli int` | Calls integration endpoints (OpenAI, Gmail, etc.). |
| **CHECK** / Verify / Status / Config / Environment | `b44cli env` | Checks environment variables and connection status. |
| **LOGIN** / Authenticate / Sign in | `b44cli auth login` | Authenticates with email and password. |
| **WHO AM I** / Current user / My info | `b44cli auth me` | Shows current authenticated user. |

<br>

---

## 💡 Code Examples

### 1. Reading Data (Most Common)

**User:** "Get all active users"

```bash
b44cli query -e Users --filter '{"status": "active"}'
```

<br>

**User:** "Find the user with email test@example.com"

```bash
b44cli query -e Users --filter '{"email": "test@example.com"}'
```

<br>

**User:** "Get record by ID 12345"

```bash
b44cli query -e Tasks --id "12345"
```

<br>

**User:** "Show me the last 10 orders"

```bash
b44cli query -e Orders -l 10 --sort "-created_date"
```

<br>

---

### 2. Understanding Data Structure

**User:** "What fields does the 'Products' entity have?"

```bash
b44cli analyze -e Products schema
```

<br>

**User:** "Check data quality for Users"

```bash
b44cli analyze -e Users quality
```

<br>

---

### 3. Creating Data

**User:** "Create a new task called 'Review PR'"

```bash
b44cli create -e Tasks -d '{"title": "Review PR", "status": "pending"}'
```

<br>

---

### 4. Updating Data

**User:** "Mark task abc123 as completed"

```bash
b44cli update -e Tasks --id "abc123" -d '{"status": "completed"}'
```

<br>

---

### 5. Deleting Data

**User:** "Delete all test records"

```bash
b44cli delete -e TestData --filter '{"is_test": true}'
```

<br>

---

### 6. Running Backend Logic

**User:** "Run the weekly report function"

```bash
b44cli func generateWeeklyReport
```

<br>

**User:** "Trigger the cleanup job with dry run"

```bash
b44cli func cleanupOldRecords -d '{"dryRun": true}'
```

<br>

---

### 7. Using AI/LLM

**User:** "Ask AI to summarize this text"

```bash
b44cli int core InvokeLLM -d '{"prompt": "Summarize: [text here]"}'
```

<br>

**User:** "Use AI with internet search"

```bash
b44cli int core InvokeLLM -d '{"prompt": "What are the latest trends in AI?"}' --internet
```

<br>

---

## ⚙️ Best Practices

<br>

### 1. Always Check Help First

If unsure about arguments, run:

```bash
b44cli <command> --help
```

<br>

### 2. Use Proper JSON Format

When passing data with `-d`, ensure strict JSON formatting:

```bash
# ✅ Correct - double quotes for keys and strings
b44cli create -e Tasks -d '{"title": "My Task", "priority": 1}'

# ❌ Wrong - single quotes inside JSON
b44cli create -e Tasks -d "{'title': 'My Task'}"
```

<br>

### 3. Escape Special Characters

In bash, escape quotes within JSON:

```bash
b44cli query -e Users --filter '{"name": "O'\''Brien"}'
```

<br>

### 4. Use Absolute Paths for Files

```bash
# ✅ Preferred
b44cli create -e Users --data-file /home/user/data/new_user.json

# ⚠️ Relative paths may fail depending on working directory
b44cli create -e Users --data-file ./new_user.json
```

<br>

### 5. Verify Before Destructive Operations

Before delete or bulk update:

```bash
# First, preview what will be affected
b44cli query -e Logs --filter '{"status": "error"}' --count

# Then delete
b44cli delete -e Logs --filter '{"status": "error"}'
```

<br>

### 6. Use Dry Run for Pipes

```bash
# Preview pipeline results
b44cli pipe -e Source --target Destination --dry-run

# Execute after verification
b44cli pipe -e Source --target Destination
```

<br>

---

## 🚨 Common Mistakes to Avoid

| ❌ Wrong | ✅ Correct | Reason |
|:---------|:-----------|:-------|
| `b44cli read -e Users` | `b44cli query -e Users` | No `read` command exists |
| `b44cli get Users` | `b44cli query -e Users` | Wrong syntax |
| `-d "{'key': 'val'}"` | `-d '{"key": "val"}'` | JSON requires double quotes |
| `--filter status=active` | `--filter '{"status": "active"}'` | Filter must be JSON |

<br>

---

<div align="center">

**[← AI Agents](ai-agents.md)** • **[Administration →](administration.md)**

</div>
