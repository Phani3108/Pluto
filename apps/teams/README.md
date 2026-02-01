# Pluto Teams App Package

This directory contains the manifest and assets required to sideload Pluto into Microsoft Teams.

## Setup Instructions

1.  **Replace Placeholders**:
    *   Open `manifest.json`.
    *   Replace `YOUR_AZURE_BOT_ID` with your Azure Bot Service ID.
    *   Replace `YOUR_AZURE_APP_ID` with your Microsoft Entra App ID.
    *   Replace `https://your-domain.com` with your active tunnel URL (e.g., ngrok) or deployed URL.

2.  **Add Icons**:
    *   Add `color.png` (192x192) and `outline.png` (32x32) to this directory.

3.  **Package**:
    *   Zip the contents of this folder: `zip -r pluto-app.zip manifest.json color.png outline.png`

4.  **Install**:
    *   Open MS Teams -> Apps -> Manage your apps -> Upload an app -> "Submit an app to your org" or "Upload a custom app".

## Architecture
*   **Bot Endpoint**: Should point to `https://your-domain.com/teams/actions`
*   **Tab URL**: Should point to `https://your-domain.com` (The Next.js App)
