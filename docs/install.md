# Install Guide

This guide explains how to install and enable the `dmn-decision-tools` plugin from this marketplace.

---

## Prerequisites

- Claude Code installed and authenticated
- Git repository or local path access to `dmn-claude-marketplace`

---

## Install from Local Path

```bash
# Step 1: Add the marketplace
/plugin marketplace add ./dmn-claude-marketplace

# Step 2: Install the plugin
/plugin install dmn-decision-tools@dmn-ai-tools

# Step 3: Reload plugins
/reload-plugins
```

---

## Verify Installation

```bash
/plugin list
/plugin details dmn-decision-tools@dmn-ai-tools
```

You should see the four skills listed:
- `/dmn-decision-tools:dmn-feel`
- `/dmn-decision-tools:dmn-validate`
- `/dmn-decision-tools:dmn-test`
- `/dmn-decision-tools:dmn-migrate`

---

## Validate the Plugin Manifest

```bash
claude plugin validate ./plugins/dmn-decision-tools --strict
```

---

## Uninstall

```bash
/plugin uninstall dmn-decision-tools@dmn-ai-tools
/plugin marketplace remove dmn-ai-tools
```
