<div align="center">

# 🛡️ Administration

### User Management & Application Logs

<br>

[![Users](https://img.shields.io/badge/Users-Management-22c55e?style=for-the-badge)](#-user-management)
[![Logs](https://img.shields.io/badge/Logs-Monitoring-3b82f6?style=for-the-badge)](#-logs)

---

</div>

<br>

Administrative commands for managing users and monitoring application activity.

<br>

---

## 👥 User Management

Commands for inviting and managing users in your Base44 application.

<br>

### Invite User

Send an invitation to a new user to join your application.

<br>

#### Syntax

```bash
b44cli users invite <email> [options]
```

<br>

#### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-r, --role` | User role: `user` or `admin` | `user` |
| `-o, --output` | Output format | `json` |

<br>

#### Examples

```bash
# Invite as regular user
b44cli users invite colleague@company.com

# Invite as admin
b44cli users invite admin@company.com --role admin
```

<br>

#### Output

```json
{
  "success": true,
  "message": "Invitation sent to colleague@company.com",
  "role": "user"
}
```

<br>

> [!NOTE]
> The invited user will receive an email with instructions to set up their account.

<br>

---

## 📜 Logs

Commands for viewing application logs and statistics.

<br>

### View Statistics

Get general application statistics including user counts and page views.

<br>

#### Syntax

```bash
b44cli logs stats [options]
```

<br>

#### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-o, --output` | Output format: `json`, `table` | `json` |
| `--save` | Save output to file | — |

<br>

#### Example

```bash
b44cli logs stats -o table
```

<br>

#### Example Output

```json
{
  "totalUsers": 150,
  "activeUsers": 89,
  "totalPageViews": 12450,
  "uniqueVisitors": 1230
}
```

<br>

---

### List Logs

Retrieve application log entries.

<br>

#### Syntax

```bash
b44cli logs list [options]
```

<br>

#### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-l, --limit` | Max logs to return | `100` |
| `-o, --output` | Output format | `json` |
| `--save` | Save output to file | — |

<br>

#### Example

```bash
b44cli logs list -l 50 -o table
```

<br>

---

### Log Page Visit

Manually log a page visit (useful for custom analytics or testing).

<br>

#### Syntax

```bash
b44cli logs log <pageName>
```

<br>

#### Example

```bash
b44cli logs log "HomePage_Visit"
b44cli logs log "Checkout_Complete"
```

<br>

#### Output

```json
{
  "success": true,
  "logged": "HomePage_Visit",
  "timestamp": "2024-01-15T14:30:00Z"
}
```

<br>

---

## 🔐 Authentication Commands

For managing your own authentication status.

<br>

| Command | Description |
|:--------|:------------|
| `b44cli auth login -e <email> -p <password>` | Login with credentials |
| `b44cli auth me` | Show current user info |
| `b44cli auth check` | Check if authenticated (boolean) |
| `b44cli auth register -e <email> -p <password>` | Register new account |

<br>

### Examples

```bash
# Login
b44cli auth login -e admin@company.com -p mypassword

# Check current user
b44cli auth me

# Verify authentication status
b44cli auth check
```

<br>

> [!TIP]
> The `login` command automatically saves the access token to your `.env` file.

<br>

---

<div align="center">

**[← AI Guide](ai-guide.md)** • **[Development →](development.md)**

</div>
