<div align="center">

# 🛠️ Development Guide

### Architecture, Testing & Contributing

<br>

[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-22c55e?style=for-the-badge)](https://github.com/TzoharLary/base44-cli/pulls)
[![Tests](https://img.shields.io/badge/Tests-Vitest-f59e0b?style=for-the-badge)](https://vitest.dev)

---

</div>

<br>

## 📂 Project Structure

```text
base44-cli/
│
├── 📁 src/
│   ├── 📁 cli/                     # CLI Layer
│   │   ├── 📁 commands/            # Command handlers (query, create, etc.)
│   │   ├── 📁 ui/                  # Visual components (spinners, banners)
│   │   ├── 📁 utils/               # Output formatting, paths
│   │   └── 📁 adapters/            # Input adapters
│   │
│   └── 📁 core/                    # Business Logic Layer
│       ├── 📁 config/              # Configuration management
│       └── 📁 utils/               # Gateway client, API utilities
│
├── 📁 bin/
│   └── 📄 base44.mjs               # CLI entry point
│
└── 📁 test/                        # Test suite
```

<br>

---

## 🏗️ Architecture

The CLI uses a **Gateway-First** architecture for security and stability.

<br>

```mermaid
flowchart LR
    subgraph Client["🖥️ Your Machine"]
        CLI["CLI Command"]
    end
    
    subgraph Base44["☁️ Base44 Cloud"]
        GW["Gateway Function"]
        API["Base44 API"]
    end
    
    CLI -->|"HTTP POST"| GW
    GW -->|"Authenticated Request"| API
    API -->|"Response"| GW
    GW -->|"JSON"| CLI
    
    style CLI fill:#22c55e,color:#fff
    style GW fill:#7c3aed,color:#fff
    style API fill:#3b82f6,color:#fff
```

<br>

### Why Gateway-First?

| Benefit | Description |
|:--------|:------------|
| 🔐 **Security** | Authentication handled server-side |
| 📦 **Stability** | No local SDK version conflicts |
| ⚡ **Performance** | Reduced install size, faster startup |

<br>

---

## 🧪 Testing

<br>

### Running Tests

```bash
# Unit Tests
npm test

# End-to-End Tests (requires .env)
npm run test:e2e
```

<br>

### Test Categories

| Type | Location | Description |
|:-----|:---------|:------------|
| **Unit** | `src/**/*.test.js` | Validation, logic, utilities |
| **E2E** | `test/e2e-full.test.js` | Real CRUD against live Gateway |

<br>

> [!WARNING]
> E2E tests create and delete **real data**. Do not run against production!

<br>

---

## 💻 Local Development

<br>

### Quick Start

```bash
# 1. Clone & Install
git clone https://github.com/TzoharLary/base44-cli.git
cd base44-cli
npm install

# 2. Link for development
npm link

# 3. Make changes in src/
# 4. Test immediately with b44cli
```

<br>

### Development Workflow

```mermaid
flowchart TD
    A["📝 Edit Code"] --> B["💾 Save"]
    B --> C["🧪 Test Manually"]
    C --> D{"✅ Works?"}
    D -->|No| A
    D -->|Yes| E["🔬 Run npm test"]
    E --> F["📤 Commit & Push"]
    
    style A fill:#3b82f6,color:#fff
    style F fill:#22c55e,color:#fff
```

<br>

---

## 🤝 Contributing

<br>

### Guidelines

| Area | Convention |
|:-----|:-----------|
| **Branches** | Feature branches from `main` |
| **Commits** | Semantic: `feat:`, `fix:`, `docs:` |
| **Testing** | Add unit tests for new logic |
| **Docs** | Update relevant `*.md` files |

<br>

### Commit Examples

```bash
feat: add new analyze subcommand
fix: resolve filter parsing bug
docs: update SETUP instructions
chore: upgrade dependencies
```

<br>

---

## 🐛 Debugging

<br>

| Issue | Solution |
|:------|:---------|
| Verbose logs needed | Set `DEBUG=true` in `.env` |
| Gateway 500 errors | Check Base44 Dashboard → Function Logs |
| SDK conflicts | Ensure using Gateway mode (default) |

<br>

---

<div align="center">

**[← Back to README](../README.md)** • **[Getting Started →](getting-started.md)**

</div>
