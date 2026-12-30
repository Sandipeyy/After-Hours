# After-Hours

A personal Discord server companion for welcome messages, goodbyes, and scheduled memes. Built with Discord.js and plain JSON storage — no database required for V1.

## Features

- Automatically generated midnight-purple welcome and goodbye cards with member avatars and server details.
- Configurable welcome and goodbye embeds with channel, title, message, color, footer, and an optional additional image.
- Message placeholders: \`{user}\`, \`{username}\`, \`{server}\`, and \`{member_count}\`.
- Welcome and goodbye previews.
- Automatic memes from Reddit, Meme API, or both, with intervals from 1 minute to 24 hours.
- Per-server JSON settings and a recent-post list to reduce duplicates.
- Scheduler restores after restart; missed posts are not replayed.
- Management commands require Administrator, Manage Server, or Manage Messages permission.

## Setup

1. Install Node.js 20 or newer.
2. Run \`npm install\`.
3. Copy \`.env.example\` to \`.env\` and set \`DISCORD_TOKEN\` and \`DISCORD_CLIENT_ID\`.
4. Enable **Server Members Intent** in the Discord Developer Portal.
5. Invite the bot with \`bot\` and \`applications.commands\` scopes. Grant View Channels, Send Messages, and Embed Links.
6. Run \`npm run deploy\`; set \`DISCORD_GUILD_ID\` for instant registration in a test server.
7. Run \`npm start\`.

## Commands

- \`/welcome\`: channel, message, title, color, footer, image, enable, disable, test, status.
- \`/goodbye\`: channel, message, title, color, footer, image, enable, disable, test, status.
- \`/meme\`: start, stop, interval, channel, source, now, status.

Meme intervals: 1, 5, 10, 15, 30 minutes; 1, 2, 6, 12, or 24 hours. Sources: Reddit, Meme API, or both.

## Data and notes

Settings are stored in \`.data/guild-config.json\`. Keep \`.env\` and \`.data\` private. Welcome and goodbye cards are rendered locally by the bot; if card rendering fails, it falls back to the configured text embed. Reddit and Meme API are third-party sources and may change or become unavailable. The bot filters NSFW/spoiler flags and avoids recently posted IDs, but external classifications cannot be guaranteed.

## License

GPL-3.0. See [LICENSE](LICENSE).
