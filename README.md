# After-Hours

A personal Discord server companion for greetings, memes, moderation and community tools. Built with Discord.js and plain JSON storage — no database required.

## Features

- Midnight-purple welcome and goodbye cards with member avatars and server details.
- Guided greeting setup with optional channels, messages, titles, footers and images.
- Automatic memes with configurable channel, source and interval.
- Ship compatibility game and 120+ built-in friendly roasts across four styles, anti-repeat history, and optional API-powered lines.
- Member warnings stored with moderator, reason and timestamp.
- Formatted server announcements.
- Automatic role assignment for new members.
- Reaction-based role selection.
- Member profiles with join date, account age, roles and warning count.
- Per-server JSON settings; no database required.

## Commands

| Command | Description |
|---|---|
| /greetings setup | Configure greeting channels and content |
| /greetings status | View greeting settings |\n| /greetings preview | Preview a welcome or goodbye card privately |
| /meme setup | Configure channel, interval, source and automatic posting |
| /meme status | View meme settings |
| /meme now | Post a meme immediately |
| /warn | Record a member warning |
| /warnings | View a member's latest warnings |
| /announcement | Publish a formatted announcement |
| /autorole setup | Set the role for new members |
| /autorole status | View autorole settings |
| /autorole disable | Turn autorole off |
| /reactionrole create | Create a reaction role message |
| /reactionrole list | List reaction role messages |
| /reactionrole remove | Remove a reaction role configuration |
| /profile | View your profile or another member's profile |
| /ship | Generate a compatibility score |
| /roast | Give a member a friendly roast; choose random, tech, chaotic or dry humour |

## Permissions and intents

Enable Server Members Intent in the Discord Developer Portal. The bot needs View Channels, Send Messages, Embed Links, Add Reactions, Read Message History and Manage Roles for role features. Keep the bot's highest role above any role it needs to assign.

Moderation commands require Moderate Members. Announcements require Manage Server. Role configuration requires Manage Roles.

## Setup

1. Install Node.js 20 or newer.
2. Run npm install.
3. Set DISCORD_TOKEN and DISCORD_CLIENT_ID.
4. Enable Server Members Intent and invite the bot with bot and applications.commands scopes.
5. Run npm run deploy.
6. Run npm start.

The GitHub Actions workflow can register commands for a specific server. Add DISCORD_TOKEN and DISCORD_CLIENT_ID as repository secrets, then run the Register Discord Commands workflow with your server ID.

## Data

Settings, warning records and recent roast history are stored in guild-config.json. Locally, the file lives in .data/. On Railway, the bot automatically uses RAILWAY_VOLUME_MOUNT_PATH when a Volume is attached, so the JSON file stays on persistent storage across restarts and redeploys.

### Railway persistent storage

1. Open the After-Hours service in your Railway project.
2. Add a Volume to that service and set its mount path to /data.
3. Redeploy the service. No extra environment variable is needed; Railway provides RAILWAY_VOLUME_MOUNT_PATH automatically.
4. Keep the Volume attached to this same service. Do not delete or wipe it, because that permanently removes the saved settings and warnings.

The app also supports a custom DATA_DIR environment variable, which takes priority over Railway's automatic mount path. Back up guild-config.json before making storage changes. Keep .env and the data file private.

## License

GPL-3.0. See LICENSE.
