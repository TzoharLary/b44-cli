# 🚀 Installation and Getting Started Guide

This guide will walk you through the initial installation process of the CLI, connecting to the Gateway, and logging into the system.

## 📦 Installation

Clone the project and install dependencies:

```bash
git clone https://github.com/TzoharLary/base44-cli.git
cd base44-cli
npm install
npm link
```

## ⚙️ Initial Setup

The CLI operates in Gateway-only mode (Thin Client). You need to configure environment variables to connect it to your Gateway function in Base44.

### 1. Project Initialization
Run the `init` command to create a basic `.env` file in the current directory:

```bash
b44cli init
```
This command creates a `.base44` directory (if it doesn't exist) and a `.env` file with default settings.

### 2. Edit Settings
Open the created `.env` file and set the following variables:

```ini
# Gateway URL (Deploy 'cliGatewayThin' function first)
BASE44_GATEWAY_URL=https://<your-base44-domain>/_functions/cliGatewayThin

# Authentication (Optional for read-only if public, required for writes)
ACCESS_TOKEN=your-access-token
```

### 3. Check Settings (`env`)
To verify that the settings are loaded correctly:

```bash
b44cli env
```
This command will display the Gateway URL, token status (exists/missing), and SDK state.

## 🔐 Authentication and Login (`auth`)

The CLI supports several commands for user management and authentication.

### Login (`login`)
Log in using email and password (against Base44 system):

```bash
b44cli auth login -e user@example.com -p password123
```
The command will save the received token in the local `.env` file and allow access to operations restricted to registered users.

### Registration (`register`)
Create a new user in the system:

```bash
b44cli auth register -e newuser@example.com -p securepass
```
You can add a referral code with `-r <code>`.

### Status Check ("Who am I")
To get details of the logged-in user:

```bash
b44cli auth me
```
Or for a boolean check if you're logged in:
```bash
b44cli auth check
```

---
[Back to Table of Contents](../README.md)
