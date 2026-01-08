# ⚡ Automation & Integrations

This guide covers the advanced capabilities of the CLI: running data pipelines, executing Backend functions, and connecting to external systems.

## 🔄 Data Pipelines (`pipe`)

The `pipe` command allows you to transfer data from a source to a target, while performing transformations. Useful for migrations, backups, or structure changes (ETL).

#### Basic Syntax
```bash
b44cli pipe -e <SourceEntity> [options]
```

#### Main Arguments:
*   `-e, --entity`: Source entity.
*   `--target`: Target entity (if you want to write).
*   `-t, --transform`: Field mapping definition. Format: `sourceField:targetField,!excludeField`.
*   `--dry-run`: "Dry" run without actual writing (for testing).

#### Examples:

1.  **Copying data between entities with field name change:**
    Copy from `OldPosts` to `Posts`, change `content` to `body`, and ignore `legacy_id` field.
    ```bash
    b44cli pipe -e OldPosts --target Posts --transform "content:body,!legacy_id"
    ```

2.  **Filtered export to JSON file:**
    ```bash
    b44cli pipe -e Users --filter '{"active": true}' --save ./active_users.json
    ```

---

## λ Function Execution (`func`)

The `func` command allows you to execute Backend functions (Cloud Functions) that run on the Base44 server.

#### Syntax
```bash
b44cli func <FunctionName> -d <JSON>
```

#### Examples:

1.  **Run weekly report:**
    ```bash
    b44cli func generateWeeklyReport -d '{"week": 42, "year": 2024}'
    ```

---

## 🔌 Integrations (`int` / `conn`)

The CLI supports external integrations (such as sending email, connecting to Slack, etc.).

#### Connection Management (`conn`)
Get Access Token for a connected service:

```bash
b44cli conn google
```

#### Integration Execution (`int`)
Execute an endpoint of an integration package.

```bash
b44cli int gmail sendEmail -d '{"to": "user@co.il", "subject": "Hello", "body": "World"}'
```

---
[Back to Table of Contents](../README.md)
