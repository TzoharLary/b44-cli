# 🤖 AI Agents Management

The CLI allows you to manage conversations with AI agents, view conversation history, and create new interactions. This capability is especially useful for testing bots and chat systems.

## Commands (`agents`)

#### List Conversations (`list`)
Display a list of all existing conversations in the system.

```bash
b44cli agents list -l 5
```

#### Get Specific Conversation (`get`)
Retrieve full content of a conversation (including messages) by ID.

```bash
b44cli agents get <ConversationID>
```

#### Create New Conversation (`create`)
Start a new conversation with a specific agent.

```bash
b44cli agents create <AgentName>
```

#### Send Message (`send`)
Send a text message into an existing conversation.

```bash
b44cli agents send <ConversationID> "Hello, agent!"
```

#### Get WhatsApp Link (`whatsapp`)
Get the link (Deep Link) to start a conversation with the agent on WhatsApp (if configured).

```bash
b44cli agents whatsapp <AgentName>
```

---
[Back to Table of Contents](../README.md)
