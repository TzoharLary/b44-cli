<div align="center">

# ⚙️ Getting Started

### Base44 CLI Installation & Configuration

<br>

[![Step 1](https://img.shields.io/badge/1-Install-22c55e?style=for-the-badge)](#-step-1-installation)
[![Step 2](https://img.shields.io/badge/2-Deploy-3b82f6?style=for-the-badge)](#-step-2-deploy-gateway)
[![Step 3](https://img.shields.io/badge/3-Configure-f59e0b?style=for-the-badge)](#-step-3-configuration)
[![Step 4](https://img.shields.io/badge/4-Verify-8b5cf6?style=for-the-badge)](#-step-4-verification)

---

</div>

<br>

## 📋 Prerequisites

| Requirement | Version | Description |
|:------------|:--------|:------------|
| **Node.js** | `≥ 18` | JavaScript runtime |
| **Base44 App** | — | Active application on Base44 |

<br>

> [!IMPORTANT]
> The CLI requires a **Gateway Function** to communicate with Base44. You **must** deploy this function before using the CLI.

<br>

---

## 📦 Step 1: Installation

Choose your preferred installation method:

<br>

<details open>
<summary><strong>🌐 Option A: Global Install (Recommended)</strong></summary>

<br>

Use the CLI from anywhere on your system:

```bash
git clone https://github.com/TzoharLary/base44-cli.git
cd base44-cli
npm install
npm link
```

✅ Now you can run `b44cli` from any directory.

</details>

<br>

<details>
<summary><strong>📁 Option B: Project-Local Install</strong></summary>

<br>

Keep the CLI inside your project:

```bash
cd my-project
git clone https://github.com/TzoharLary/base44-cli.git
cd base44-cli
npm install
```

Run commands with relative path: `./base44-cli/bin/base44.mjs query -e Updates`

</details>

<br>

---

## 🚀 Step 2: Deploy Gateway

Deploy a lightweight proxy function to your Base44 app.

<br>

### Instructions

Choose one of the following methods to deploy the function:

<br>

<details open>
<summary><strong>Option 1: Manual Creation (IDE)</strong></summary>

<br>

1. Create a file `functions/cliGatewayThin.ts` in your local project
2. Paste the code below into the file
3. Commit and push changes to GitHub
4. Verify your Base44 Dashboard shows a green sync dot
5. Go to **Base44 Dashboard** → **Code** → **Deploy**

</details>

<br>

<details>
<summary><strong>Option 2: AI Assistant (Dashboard)</strong></summary>

<br>

1. Enable **Backend Functions** in your Base44 app settings if not already enabled
2. Open the AI Chat in the Base44 interface
3. Paste the code below and say:
   > "Create a backend function named `cliGatewayThin` with this code"

</details>

<br>

<details open>
<summary><strong>📄 Gateway Function Code</strong></summary>

```typescript
/**
 * CLI Gateway Thin - Minimal Proxy
 * Forwards CLI requests to Base44 API with authentication.
 */

Deno.serve(async (req) => {
    // CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response(null, {
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization, api_key, Base44-Api-Url',
            },
        });
    }

    if (req.method !== 'POST') {
        return Response.json({ success: false, error: 'Use POST' }, { status: 405 });
    }

    try {
        const { path, httpMethod = 'GET', body = null } = await req.json();

        if (!path) {
            return Response.json({ success: false, error: 'Missing path' }, { status: 400 });
        }

        const apiKey = req.headers.get('api_key') || req.headers.get('apikey');
        const serverUrl = req.headers.get('Base44-Api-Url') || 'https://app.base44.com';

        if (!apiKey) {
            return Response.json({ success: false, error: 'api_key header is required' }, { status: 401 });
        }

        const response = await fetch(serverUrl + path, {
            method: httpMethod,
            headers: {
                'Content-Type': 'application/json',
                'api_key': apiKey
            },
            body: body ? JSON.stringify(body) : undefined
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            return Response.json({
                success: false,
                error: data?.message || `API Error: ${response.status}`,
                details: data
            }, { status: response.status });
        }

        return Response.json({ success: true, data });

    } catch (err) {
        return Response.json({ success: false, error: err.message }, { status: 500 });
    }
});
```

</details>

<br>

### Get Function URL

After deploying:
1. Click **API** (bottom-left corner of code editor)
2. Copy the **Function URL** — this is your `BASE44_GATEWAY_URL`

<br>

---

## 🔧 Step 3: Configuration

Create a `.env` file in your project root:

```bash
# Required
BASE44_GATEWAY_URL=https://your-app.base44.app/api/apps/YOUR_APP_ID/functions/cliGatewayThin
BASE44_API_KEY=your-api-key
BASE44_APP_ID=your-app-id

# Optional
DEBUG=true
```

<br>

> [!CAUTION]
> **🔐 Security Warning**
>
> Add `.env` to your `.gitignore` immediately:
> ```text
> .env
> ```
> **Never commit API keys to version control!**

<br>

### Where to Find Credentials

| Variable | Location |
|:---------|:---------|
| `BASE44_GATEWAY_URL` | Dashboard → Code → Your Function → API |
| `BASE44_API_KEY` | Dashboard → Settings → API Keys |
| `BASE44_APP_ID` | Inside `BASE44_GATEWAY_URL` (after `/api/apps/`) |

<br>

---

## ✅ Step 4: Verification

Run the environment check:

```bash
b44cli env
```

<br>

**Expected output:**

```
✅ BASE44_GATEWAY_URL: Configured
✅ BASE44_API_KEY: Configured
✅ BASE44_APP_ID: Configured
```

<br>

### First Query

Test that everything works:

```bash
b44cli query -e Updates -l 5
```

<br>

---

## 🔐 Authentication (Optional)

For write operations or accessing protected resources, you can authenticate:

```bash
# Login with email and password
b44cli auth login -e user@example.com -p password123

# Check current user
b44cli auth me

# Register new user
b44cli auth register -e newuser@example.com -p securepass
```

The login command saves the token to your `.env` file automatically.

<br>

---

## 🔥 Troubleshooting

<details>
<summary><strong>❌ "Method Not Allowed" Error</strong></summary>

<br>

- Ensure `cliGatewayThin` is deployed correctly
- Verify the URL in `BASE44_GATEWAY_URL` is correct
- Check that the function is published (not just saved)

</details>

<details>
<summary><strong>❌ "api_key header required" Error</strong></summary>

<br>

- Check that `BASE44_API_KEY` is set in `.env`
- Verify the key is valid in Base44 Settings → API Keys
- Ensure the `.env` file is in the correct directory

</details>

<details>
<summary><strong>❌ Connection Errors / Timeout</strong></summary>

<br>

- Confirm internet connectivity
- Check Base44 service status
- Try running `b44cli env` to verify configuration
- Check if your firewall blocks outgoing HTTPS requests

</details>

<details>
<summary><strong>❌ "Entity not found" Error</strong></summary>

<br>

- Verify the entity name is spelled correctly (case-sensitive)
- Check that the entity exists in your Base44 application
- Run `b44cli analyze -e YourEntity schema` to inspect available fields

</details>

<br>

---

<div align="center">

**[← Back to README](../README.md)** • **[Data Management →](data-management.md)**

</div>
