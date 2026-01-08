# 🗃️ Data Management

The CLI provides complete CRUD (Create, Read, Update, Delete) capabilities for managing entities in Base44.

## 📖 Reading Data (`query`)

The `query` command allows you to retrieve data with advanced filtering.

#### Basic Syntax
```bash
b44cli query -e <EntityName> [options]
```

#### Usage Examples:

1.  **Fetching a table:** Retrieve the last 10 records as a table.
    ```bash
    b44cli query -e Products -l 10 -o table
    ```

2.  **Simple filtering:** Retrieve records where status is 'active'.
    ```bash
    b44cli query -e Users --filter '{"status": "active"}'
    ```

3.  **Search by ID:**
    ```bash
    b44cli query -e Orders --id "order-12345"
    ```

4.  **Select specific fields (`select`):**
    ```bash
    b44cli query -e Articles --select "id,title,author"
    ```

5.  **Save to file:**
    ```bash
    b44cli query -e Logs --save ./output/logs.json
    ```

---

## ➕ Creating Data (`create`)

Create new records in an entity.

#### Basic Syntax
```bash
b44cli create -e <EntityName> [options]
```

#### Examples:

1.  **Create from inline JSON:**
    ```bash
    b44cli create -e Tasks -d '{"title": "New Task", "priority": 1}'
    ```

2.  **Create from file:**
    ```bash
    b44cli create -e Users --data-file ./new_user.json
    ```

---

## ✏️ Updating Data (`update`)

Update an existing record by ID.

#### Basic Syntax
```bash
b44cli update -e <EntityName> --id <RecordID> [options]
```

#### Examples:

1.  **Update a single field:**
    ```bash
    b44cli update -e Products --id "prod-1" -d '{"price": 99.9}'
    ```

2.  **Update content from text file (e.g., Markdown):**
    ```bash
    b44cli update -e Docs --id "doc-1" --raw-file ./content.md --raw-field "body"
    ```

---

## 🗑️ Deleting Data (`delete`)

Delete records from the database. **Warning: This operation is irreversible.**

#### Basic Syntax
```bash
b44cli delete -e <EntityName> [options]
```

#### Examples:

1.  **Delete by ID:**
    ```bash
    b44cli delete -e Comments --id "c-123"
    ```

2.  **Bulk delete by filter:**
    Delete all failed attempts:
    ```bash
    b44cli delete -e Logs --filter '{"status": "error"}'
    ```

---
[Back to Table of Contents](../README.md)
