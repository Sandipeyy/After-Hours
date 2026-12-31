# After-Hours

A personal Discord server companion for greetings, memes, moderation and community tools. Built with Discord.js and plain JSON storage — no database required.

## Features

- Personalized midnight-purple welcome and goodbye cards with member avatars and member details.
- Welcome and goodbye messages delivered to the configured server channel and the member's DM.
- Guided greeting setup with configurable channels, messages, titles, footers and optional images.
- Private greeting previews before enabling messages.
- Automatic memes with configurable channel and posting interval (Meme API).
- 24/7 voice-channel lofi radio with automatic backup-stream failover, reconnects and saved settings.
- Ship compatibility results with a stable score for each pair.
- 120+ built-in friendly roasts across four styles, with anti-repeat history and optional API-powered lines.
- Member profiles with join date, account age, server tenure, boost status, roles and warning count.
- Member warnings, formatted announcements, autoroles and reaction roles.
- Tickets, private reports, channel locks, slowmode, mod and message logs.
- Birthday shout-outs, reminders, button role menus and anonymous lanterns.
- Friendly actions and an animal guessing game.
- Per-server JSON settings; no database required.

## Commands

| Command | Description |
|---|---|
| `/help` | List commands |
| `/hug` `/highfive` `/pat` | Friendly actions |
| `/ticket` `/report` | Contact staff |
| `/lock` `/unlock` `/slowmode` | Channel control |
| `/logs` | Edited and deleted message logs |
| `/rolemenu` | Button roles |
| `/lantern` | Anonymous kind notes (staff can trace) |
| `/guess` | Animal guessing game |
| `/remind` | Set, list and cancel reminders |
| `/settings` | View settings and set the mod log channel |
| `/backup` | Server owner: download settings |
| `/greetings` | Set up, check and preview greetings |
| `/meme` | Set up and post memes |
| `/lofi setup` `/lofi start` `/lofi stop` `/lofi status` `/lofi switch` | 24/7 lofi voice radio and backup source controls |
| `/birthday` | Save birthdays and choose the shout-out channel |
| `/ship` | Compatibility score |
| `/roast` | Friendly roast |
| `/profile` | Member profile |
| `/warnings` | Add, view, remove and clear warnings |
| `/timeout` | Time out a member |
| `/purge` | Bulk delete messages |
| `/announcement` | Publish text, an image, or both |
| `/autorole` | Role for new members |
| `/reactionrole` | Reaction role messages |

## Greeting defaults

Welcome title: `Welcome to {server}!`

Welcome message: “You've found your place in the after-hours, {user}. Welcome to {server}! You're member #{member_count}. Settle in, meet the community, and make yourself at home.”

Goodbye title: `Until next time, {username}.`

Goodbye message: “The night won't be quite the same without you, {username}. Thanks for being part of {server}. Wherever you go next, take care — you're always welcome back.”

Available placeholders: `{user}`, `{username}`, `{server}`, and `{member_count}`.

Both greeting types are sent to the configured channel and to the member's DM. Discord may block the DM when the member's privacy settings or server relationship do not allow it; channel delivery is independent and still proceeds.

## Permissions and intents

Enable Server Members Intent and Message Content Intent in the Discord Developer Portal. Tickets and channel locks also need Manage Channels. The bot needs View Channels, Send Messages, Embed Links, Add Reactions, Read Message History, Attach Files, Manage Roles for role features, Manage Messages for /purge and Moderate Members for /timeout. For `/lofi`, it also needs Connect and Speak in the selected voice channel. Keep the bot's highest role above any role it needs to assign.

Warnings and timeouts require Moderate Members; purge requires Manage Messages; lock and slowmode require Manage Channels. Announcements, greetings, memes, settings, logs, birthday setup and lantern setup require Manage Server. Role configuration requires Manage Roles.

## Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Set `DISCORD_TOKEN` and `DISCORD_CLIENT_ID`.
4. Enable Server Members Intent and Message Content Intent, then invite the bot with `bot` and `applications.commands` scopes.
5. Run `npm run deploy`.
6. Run `npm start`.
7. In Discord, run `/settings modlog`, `/logs`, `/birthday setup` and `/lantern setup` as needed. Use private staff channels for the two logs.
8. For lofi, run `/lofi setup` and choose a voice channel, then `/lofi start`. The bot remembers the setting and attempts to reconnect after restarts. Use `/lofi switch` to change the active stream manually.

The GitHub Actions workflow can register commands for a specific server. Add `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` as repository secrets, then run the Register Discord Commands workflow with your server ID.

## Data

Settings, warnings, roast history, birthdays, reminders and lantern sender records (the latest 200) are stored in `guild-config.json`. Locally, the file lives in `.data/`. The app supports a custom `DATA_DIR` environment variable and also recognizes `RAILWAY_VOLUME_MOUNT_PATH` when a persistent volume is attached.

## 24/7 lofi radio

The radio uses `@discordjs/voice` and the bundled `ffmpeg-static` binary to transcode live radio streams for Discord voice. It needs a continuously running Node.js host; Cloudflare Workers/Pages are not suitable for maintaining a Discord voice connection. The default primary stream is MUGEN Radio (`https://mugenradio.com/hls/live.m3u8`), with Radio France Mouv' LoFi as the backup (`https://stream.radiofrance.fr/mouv/mouv_lofi.m3u8`). Both can be overridden with `LOFI_PRIMARY_URL` and `LOFI_BACKUP_URL`. MUGEN Radio publishes its stream under CC BY-NC 4.0; keep attribution to MUGEN Radio / mugenradio.com and only use it in non-commercial contexts. Third-party radio streams can change or become unavailable, so automatic failover is best-effort rather than a guaranteed uptime SLA.

Back up `guild-config.json` before making storage changes. Keep `.env` and the data file private.

## License

GPL-3.0. See LICENSE.
