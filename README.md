# After-Hours

A personal Discord server companion for greetings, memes, moderation and community tools. Built with Discord.js and plain JSON storage — no database required.

## Features

- Personalized midnight-purple welcome and goodbye cards with member avatars and member details.
- Welcome and goodbye messages delivered to the configured server channel and the member's DM.
- Guided greeting setup with configurable channels, messages, titles, footers and optional images.
- Private greeting previews before enabling messages.
- Automatic memes with configurable channel, source and posting interval.
- Ship compatibility results with a stable score for each pair.
- 120+ built-in friendly roasts across four styles, with anti-repeat history and optional API-powered lines.
- Member profiles with join date, account age, server tenure, boost status, roles and warning count.
- Member warnings, formatted announcements, autoroles and reaction roles.
- Per-server JSON settings; no database required.

## Commands

| Command | Description |
|---|---|
| `/greetings setup` | Configure welcome and goodbye channels, messages and card options |
| `/greetings status` | View greeting settings |
| `/greetings preview type:welcome` | Preview the welcome card and message privately |
| `/greetings preview type:goodbye` | Preview the goodbye card and message privately |
| `/meme setup` | Configure channel, interval, source and automatic posting |
| `/meme status` | View meme settings |
| `/meme now` | Post a meme immediately |
| `/roast` | Give a member a friendly roast in random, tech, chaotic or dry style |
| `/ship` | Generate a just-for-fun compatibility score for two members |
| `/profile` | View a member's server profile |
| `/warn` | Record a member warning |
| `/warnings` | View a member's latest warnings |
| `/announcement` | Publish a formatted announcement |
| `/autorole setup` | Set the role for new members |
| `/autorole status` | View autorole settings |
| `/autorole disable` | Turn autorole off |
| `/reactionrole create` | Create a reaction role message |
| `/reactionrole list` | List reaction role messages |
| `/reactionrole remove` | Remove a reaction role configuration |

## Greeting defaults

Welcome title: `Welcome to {server}!`

Welcome message: “You've found your place in the after-hours, {user}. Welcome to {server}! You're member #{member_count}. Settle in, meet the community, and make yourself at home.”

Goodbye title: `Until next time, {username}.`

Goodbye message: “The night won't be quite the same without you, {username}. Thanks for being part of {server}. Wherever you go next, take care — you're always welcome back.”

Available placeholders: `{user}`, `{username}`, `{server}`, and `{member_count}`.

Both greeting types are sent to the configured channel and to the member's DM. Discord may block the DM when the member's privacy settings or server relationship do not allow it; channel delivery is independent and still proceeds.

## Permissions and intents

Enable Server Members Intent in the Discord Developer Portal. The bot needs View Channels, Send Messages, Embed Links, Add Reactions, Read Message History and Manage Roles for role features. Keep the bot's highest role above any role it needs to assign.

Moderation commands require Moderate Members. Announcements require Manage Server. Role configuration requires Manage Roles.

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID`.
4. Enable Server Members Intent and invite the bot with `bot` and `applications.commands` scopes.
5. Run `npm run deploy`.
6. Run `npm start`.

The GitHub Actions workflow can register commands for a specific server. Add `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` as repository secrets, then run the Register Discord Commands workflow with your server ID.

## Data

Settings, warning records and recent roast history are stored in `guild-config.json`. Locally, the file lives in `.data/`. The app supports a custom `DATA_DIR` environment variable and also recognizes `RAILWAY_VOLUME_MOUNT_PATH` when a persistent volume is attached.

Back up `guild-config.json` before making storage changes. Keep `.env` and the data file private.

## License

GPL-3.0. See LICENSE.
