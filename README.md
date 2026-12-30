# After-Hours

A personal Discord server companion for welcome messages, goodbyes, and scheduled memes. Built with Discord.js and plain JSON storage — no database required for V1.

## Features

- Automatically generated midnight-purple welcome and goodbye cards with member avatars and server details.
- Default welcome and goodbye messages are ready to use after setup.
- Simple setup commands select a channel and enable the feature in one step.
- Configurable welcome and goodbye embeds with channel, title, message, color, footer, and an optional additional image.
- Message placeholders: `{user}`, `{username}`, `{server}`, and `{member_count}`.
- Welcome and goodbye previews.
- Automatic memes from the configured providers, with intervals from 1 minute to 24 hours. Provider details are not shown in posted messages or status.
- Per-server JSON settings and a recent-post list to reduce duplicates.
- Scheduler restores after restart; missed posts are not replayed.
- Management commands require Administrator, Manage Server, or Manage Messages permission.

## Commands

- `/welcome setup channel:#channel` — choose a channel and enable welcome messages with the default card and message.
- `/welcome status`, `/welcome test`, `/welcome message`, `/welcome title`, `/welcome color`, `/welcome footer`, `/welcome image`, `/welcome channel`, `/welcome enable`, `/welcome disable`.
- `/goodbye setup channel:#channel` — choose a channel and enable goodbye messages with the default card and message.
- `/goodbye status`, `/goodbye test`, `/goodbye message`, `/goodbye title`, `/goodbye color`, `/goodbye footer`, `/goodbye image`, `/goodbye channel`, `/goodbye enable`, `/goodbye disable`.
- `/meme now`, `/meme status`, `/meme start`, `/meme stop`, `/meme interval`, `/meme channel`, `/meme source`.

Meme intervals: 1, 5, 10, 15, 30 minutes; 1, 2, 6, 12, or 24 hours.

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID`.
4. Enable **Server Members Intent** in the Discord Developer Portal.
5. Invite the bot with `bot` and `applications.commands` scopes. Grant View Channels, Send Messages, and Embed Links.
6. Run `npm run deploy`.
7. Run `npm start`.

## Data and notes

Settings are stored in `.data/guild-config.json`. Keep `.env` and `.data` private. Welcome and goodbye cards are rendered locally by the bot; if card rendering fails, it falls back to the configured text embed. External meme providers may change or become unavailable. The bot filters NSFW/spoiler flags and avoids recently posted IDs, but external classifications cannot be guaranteed.

## License

GPL-3.0. See [LICENSE](LICENSE).
