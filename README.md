# After-Hours

A personal Discord server companion for welcome messages, goodbyes, and scheduled memes. Built with Discord.js and plain JSON storage — no database required for V1.

## Features

- Automatically generated midnight-purple welcome and goodbye cards with member avatars and server details.
- Default welcome and goodbye messages are ready to use after setup.
- One setup command configures both greeting channels and enables them.
- Customizable greeting messages, titles, footers, and optional images.
- All bot embeds use the After-Hours midnight-purple color.
- Message placeholders: `{user}`, `{username}`, `{server}`, and `{member_count}`.
- Welcome and goodbye previews.
- Automatic memes from the configured providers, with intervals from 1 minute to 24 hours. Provider details are not shown in posted messages or status.
- Per-server JSON settings and a recent-post list to reduce duplicates.
- Scheduler restores after restart; missed posts are not replayed.
- Management commands require Administrator, Manage Server, or Manage Messages permission.

## Commands

- `/greetings setup` — choose a welcome channel and a goodbye channel; both features are enabled with the defaults.
- `/greetings status` — view both configurations.
- `/greetings test type:Welcome` or `/greetings test type:Goodbye` — preview a greeting.
- `/greetings channel type:Welcome channel:#channel` — change one channel.
- `/greetings message`, `/greetings title`, `/greetings footer`, `/greetings image` — customize either greeting using the `type` option.
- `/greetings enable` and `/greetings disable` — enable or disable either greeting using the `type` option.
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