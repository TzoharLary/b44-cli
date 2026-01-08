<div align="center">

# 🚀 Base44 CLI

### *Unofficial Community Edition*

[![MIT License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![Base44](https://img.shields.io/badge/Base44-Platform-7c3aed?style=for-the-badge)](https://base44.com)

<br>

**A powerful command-line interface for Base44 database management**

*Created by [Tzohar Lary](https://github.com/TzoharLary)*

<br>

---

[📦 Quick Start](#-quick-start) • [✨ Features](#-features) • [📖 Documentation](#-documentation) • [🤖 AI Agents](#-ai-agents)

---

</div>

<br>

> [!CAUTION]
> **Unofficial Project** — This CLI is a community tool and is **not** affiliated with or endorsed by Base44. Use at your own risk.

<br>

## ✨ Features

<table>
<tr>
<td width="50%">

### 🗃️ Entity Management
Full CRUD operations via Gateway
- Query with filters & pagination
- Create single or bulk records
- Update with JSON or file input
- Delete by ID or filter

</td>
<td width="50%">

### 📊 Data Analysis
Deep insights into your data
- Schema inspection
- Data quality reports
- Field size analysis
- Distinct value counts

</td>
</tr>
<tr>
<td width="50%">

### 🔌 Integrations
Connect to external services
- Invoke LLMs with context
- Call any integration endpoint
- JSON schema responses

</td>
<td width="50%">

### 🎨 Premium UI
Beautiful terminal experience
- Animated spinners
- Styled output
- Branded banners

</td>
</tr>
</table>

<br>

## 🚀 Quick Start

```bash
# 1. Clone & Install
git clone https://github.com/TzoharLary/base44-cli.git
cd base44-cli && npm install && npm link

# 2. Deploy Gateway (see docs/getting-started.md)
# You MUST deploy the backend function 'cliGatewayThin' first.

# 3. Configure .env
# Set BASE44_GATEWAY_URL, BASE44_API_KEY, and BASE44_APP_ID

# 4. Verify Setup
b44cli env

# 5. Run Your First Query
b44cli query -e Updates -l 5

# 6. Analyze Data Structure
b44cli analyze -e Updates schema
```

> 📘 **Full setup instructions** → **[docs/getting-started.md](docs/getting-started.md)**

<br>

## 📖 Documentation

| Document | Description |
|:---------|:------------|
| **[📦 Getting Started](docs/getting-started.md)** | Installation, Gateway deployment, configuration |
| **[🗃️ Data Management](docs/data-management.md)** | Full CRUD operations: query, create, update, delete |
| **[📊 Analyzers](docs/analyzers.md)** | Data analysis tools: schema, quality, size, distinct |
| **[⚡ Automation](docs/automation.md)** | Pipelines, functions, and integrations |
| **[🤖 AI Agents](docs/ai-agents.md)** | Managing agent conversations |
| **[🛡️ Administration](docs/administration.md)** | User management and logs |
| **[🛠️ Development](docs/development.md)** | Architecture, testing, contributing |

<br>

## 🤖 AI Agents

If you are an AI agent (or building bots), please read the dedicated guide:

👉 **[AI Agent Guide (Intents & Prompts)](docs/ai-guide.md)**

<br>

## 📜 License

Released under the **MIT License**.

<br>

---

<div align="center">

<sub>Made with ❤️ by the community</sub>

</div>
