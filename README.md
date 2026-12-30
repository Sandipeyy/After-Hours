# After-Hours

A personal Discord server companion for greetings, scheduled memes, and small community fun. Built with Discord.js and plain JSON storage — no database required for V1.

## Features

- Automatically generated midnight-purple welcome and goodbye cards with member avatars and server details.
- One setup command configures both greeting channels and enables them.
- Customizable greeting messages, titles, footers, and optional images.
- All bot embeds use the After-Hours midnight-purple color.
- Welcome and goodbye previews.
- Automatic memes from the configured providers, with intervals from 1 minute to 24 hours.
- Ship compatibility game for two members.
- Friendly roast command with a varied built-in generator.
- Optional Snark API integration for fresh AI-generated roasts.
- Per-server JSON settings and a recent-post list to reduce meme duplicates.
- Scheduler restores after restart; missed posts are not replayed.

## Commands

- `/greetings setup` — choose a welcome channel and a goodbye channel; both are enabled with defaults.
- `/greetings status` — view both configurations.
- `/greetings test`, `/greetings channel`, `/greetings message`, `/greetings title`, `/greetings footer`, `/greetings image`, `/greetings enable`, and `/greetings disable` — manage greetings.
- `/meme now`, `/meme status`, `/meme start`, `/meme stop`, `/meme interval`, `/meme channel`, and `/meme source`.
- `/ship user1 user2` — generate a random compatibility score.
- `/roast target` — generate a friendly roast for a member.

## Optional AI roast API

The roast command works without any extra service. To use unique AI-generated roasts, set `ROAST_API_URL` to the base URL of your own running [Snark](https://github.com/PramodTKodag/snark) instance. The bot calls its `/v1/wit/roast/{name}/` endpoint with a funny, short response preference. If the service is unavailable, the built-in generator is used automatically.

Snark is self-hosted software; its documentation does not provide a ready-to-use public API host. Do not put API credentials or private URLs in a public repository.

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID`.
4. Enable **Server Members Intent** in the Discord Developer Portal.
5. Invite the bot with `bot` and `applications.commands` scopes. Grant View Channels, Send Messages, and Embed Links.
6. Run `npm run deploy`.
7. Run `npm start`.

## Data and notes

Settings are stored in `.data/guild-config.json`. Keep `.env` and `.data` private. Welcome and goodbye cards are rendered locally; if card rendering fails, the bot falls back to a text embed. External meme providers may change or become unavailable.

## License

GPL-3.0. See [LICENSE](LICENSE).
