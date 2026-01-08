<div align="center">

# 🤖 AI Agents

### Managing Agent Conversations

<br>

[![List](https://img.shields.io/badge/List-Conversations-22c55e?style=for-the-badge)](#list-conversations)
[![Get](https://img.shields.io/badge/Get-Details-3b82f6?style=for-the-badge)](#get-conversation)
[![Create](https://img.shields.io/badge/Create-New-f59e0b?style=for-the-badge)](#create-conversation)
[![Send](https://img.shields.io/badge/Send-Message-8b5cf6?style=for-the-badge)](#send-message)

---

</div>

<br>

The `agents` command group allows you to interact with AI Agent conversations in your Base44 application.

<br>

> [!IMPORTANT]
> Agent commands require authentication. Make sure `ACCESS_TOKEN` is set in your `.env` file or run `b44cli auth login` first.

<br>

---

## 📋 List Conversations

View all existing conversations.

<br>

### Syntax

```bash
b44cli agents list [options]
```

<br>

### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-l, --limit` | Max conversations to return | `100` |
| `--skip` | Number to skip (pagination) | `0` |
| `--sort` | Sort field | `-created_date` |
| `-a, --agent` | Filter by agent name | — |
| `-o, --output` | Output format: `json`, `table` | `json` |
| `--save` | Save output to file | — |

<br>

### Examples

```bash
# List last 10 conversations
b44cli agents list -l 10

# Filter by agent name
b44cli agents list --agent "CustomerSupport"

# Output as table
b44cli agents list -o table
```

<br>

---

## 🔍 Get Conversation

Get details of a specific conversation including messages.

<br>

### Syntax

```bash
b44cli agents get <conversationId> [options]
```

<br>

### Options

| Option | Description | Default |
|:-------|:------------|:--------|
| `-o, --output` | Output format | `json` |
| `--save` | Save output to file | — |
| `--no-messages` | Exclude messages from output | `false` |

<br>

### Examples

```bash
# Get full conversation with messages
b44cli agents get conv-abc123

# Get metadata only (no messages)
b44cli agents get conv-abc123 --no-messages

# Save to file
b44cli agents get conv-abc123 --save ./conversation.json
```

<br>

---

## ➕ Create Conversation

Start a new conversation with an agent.

<br>

### Syntax

```bash
b44cli agents create <agentName> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-m, --metadata` | Optional metadata as JSON |
| `-o, --output` | Output format |

<br>

### Examples

```bash
# Create simple conversation
b44cli agents create "CustomerSupport"

# Create with metadata
b44cli agents create "SalesBot" -m '{"source": "cli", "priority": "high"}'
```

<br>

### Output

```json
{
  "id": "conv-xyz789",
  "agent": "CustomerSupport",
  "created_date": "2024-01-15T10:30:00Z",
  "status": "active"
}
```

<br>

---

## 💬 Send Message

Send a message to an existing conversation.

<br>

### Syntax

```bash
b44cli agents send <conversationId> <message> [options]
```

<br>

### Options

| Option | Description |
|:-------|:------------|
| `-o, --output` | Output format |

<br>

### Examples

```bash
# Send a message
b44cli agents send conv-abc123 "Hello, I need help with my order"

# Send and get JSON response
b44cli agents send conv-abc123 "What's my order status?" -o json
```

<br>

---

## 📱 WhatsApp Integration

Get a WhatsApp connection URL for an agent.

<br>

### Syntax

```bash
b44cli agents whatsapp <agentName>
```

<br>

### Example

```bash
b44cli agents whatsapp "CustomerSupport"

# Output:
# WhatsApp URL: https://wa.me/1234567890?text=...
```

<br>

---

## 🔄 Complete Workflow Example

```bash
# 1. Create a new conversation
b44cli agents create "SupportAgent"
# Returns: conv-new123

# 2. Send initial message
b44cli agents send conv-new123 "I need help resetting my password"

# 3. Continue the conversation
b44cli agents send conv-new123 "My email is user@example.com"

# 4. Get full conversation history
b44cli agents get conv-new123 --save ./support-case.json
```

<br>

---

<div align="center">

**[← Automation](automation.md)** • **[AI Guide →](ai-guide.md)**

</div>
