# 🛡️ Administration and Management

Commands for managing users, permissions, and logs in the system.

## 👥 User Management (`users`)

The `users` command is used to invite new users to the project.

#### Invite User (`invite`)

Send an invitation for a user to join the application.

```bash
b44cli users invite <email> --role <role>
```

*   `--role`: User role (`user` or `admin`). Default: `user`.

**Example:**
```bash
b44cli users invite colleague@company.com --role admin
```

---

## 📜 Log Management (`logs`)

The `logs` command allows viewing system logs and usage statistics.

> ⚠️ **Note:** Some log commands depend on the SDK version and extended Gateway availability.

#### View Statistics (`stats`)
Display general statistics about the application (number of users, page views).

```bash
b44cli logs stats
```

#### Manual Log Entry (`log`)
Manual recording of a page visit or action (for testing purposes).

```bash
b44cli logs log "HomePage_Visit"
```

---
[Back to Table of Contents](../README.md)
