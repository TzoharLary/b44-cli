# 🤖 AI Agent Guide for Base44 CLI

This document provides explicit instructions for AI agents and LLMs interacting with the `b44cli` tool.


## 🗺️ Command Mapping (Intents)

Use this table to map user natural language requests to the correct CLI executable commands.

| User Intent / Keywords | **Exec Command** | **Explanation** |
|:---|:---|:---|
| **READ** / Get / Fetch / Find / Search / Look up | `b44cli query` | The `query` command handles all read operations. See [Data Management](../docs/data-management.md) |
| **ANALYZE** / Inspect / Check Schema / Structure | `b44cli analyze` | See [Analyzers](../docs/analyzers.md) |
| **CREATE** / Add / New / Insert / Generate | `b44cli create` | See [Data Management](../docs/data-management.md) |
| **UPDATE** / Edit / Modify / Change / Patch | `b44cli update` | See [Data Management](../docs/data-management.md) |
| **DELETE** / Remove / Destroy / Clear | `b44cli delete` | See [Data Management](../docs/data-management.md) |
| **RUN** / Execute / Call / Invoke / Trigger | `b44cli func` | See [Automation](../docs/automation.md) |
| **CHECK** / Verify / Status / Config | `b44cli env` | See [Getting Started](../docs/getting-started.md) |

## 💡 Code Examples (Few-Shot Prompting)

### 1. Reading Data (The most common error source)
**User:** "Read the user with email test@example.com"
**❌ Wrong:** `b44cli read -e Users ...` (Command does not exist)
**✅ Correct:**
```bash
b44cli query -e Users --filter '{"email": "test@example.com"}'
```

**User:** "Get record by ID 12345"
**✅ Correct:**
```bash
b44cli query -e Task --id "12345"
```

### 2. Understanding Data Structure
**User:** "What fields does the 'Updates' entity have?"
**✅ Correct:**
```bash
b44cli analyze -e Updates schema
```

### 3. Running Backend Logic
**User:** "Run the weekly report function"
**✅ Correct:**
```bash
b44cli func generateWeeklyReport
```

## ⚙️ Best Practices for Agents
1.  **Always checking `--help`**: If unsure about arguments, run `b44cli <command> --help` first.
2.  **JSON format**: When passing data with `-d`, ensure strict JSON formatting (quotes around keys).
3.  **Filenames**: Prefer absolute paths when referencing files.
