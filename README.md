# NeverMore — Moderation & Welcome Discord Bot

A strict moderation bot with a fully customizable welcome embed and voice-channel controls. Slash commands only, one-file design, JSON storage.

---

## Setup

### 1. Create the Discord Application

1. Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Click **New Application** and give it a name (e.g. "NeverMore").
3. Go to **Bot** → click **Reset Token** → **copy the token** (you'll need it in step 4).

### 2. Enable Privileged Intents

In the **Bot** section of the Developer Portal, enable:

- ✅ **Server Members Intent**
- ✅ **Message Content Intent**

(Voice States is non-privileged and enabled by default.)

### 3. Invite the Bot

Go to **OAuth2 → URL Generator**:

- **Scopes:** `bot`, `applications.commands`
- **Bot Permissions:**
  - View Channels
  - Send Messages
  - Embed Links
  - Attach Files
  - Manage Messages
  - Manage Channels
  - Kick Members
  - Ban Members
  - Moderate Members
  - Move Members
  - Connect

Copy the generated URL and open it in your browser to invite the bot.

### 4. Configure the Token

```bash
cp .env.example .env
```

Open `.env` and replace `your-bot-token-here` with your actual token.

> ⚠️ **Never commit `.env` to version control.** Add it to your `.gitignore`.

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the Bot

```bash
python bot.py
```

Slash commands sync globally on startup. They may take up to an hour to appear in new servers.

### 7. Move the Bot's Role

In your server's **Settings → Roles**, drag the bot's role **above** every role it needs to moderate. Discord enforces role hierarchy — the bot cannot kick, ban, timeout, or move members with equal or higher roles.

---

## Commands

> 💡 **Invocation Methods:**
> - **Default Prefix:** `!<command>` (e.g. `!help`, `!warn @member spam`, `!antinuke setup`)
> - **Slash Commands:** `/<command>` (e.g. `/help`, `/warn`, `/antinuke`)
> - **No-Prefix Mode:** Users granted No-Prefix privileges can run commands without any prefix!

### Help & Utilities

| Command | Prefix | Description |
|---------|--------|-------------|
| `/help [command]` | `!help [command]` | Interactive help dashboard with category dropdown & buttons |
| `/emojis list` | `!emojis list` | Browse all 41 custom neon glass emojis & unicode fallbacks |
| `/emojis view <name>` | `!emojis view <name>` | High-resolution inspection of an emoji |
| `/emojis upload <name>` | `!emojis upload <name>` | Upload transparent emoji directly to the server |

### Welcome (`/welcome` or `!welcome` — requires Manage Server)

| Command | Prefix | Description |
|---------|--------|-------------|
| `/welcome channel #channel` | `!welcome channel #channel` | Set the welcome channel |
| `/welcome edit` | `/welcome edit` | Pop-up form: text above embed, title, description, image URL, footer |
| `/welcome banner <image>` | `!welcome banner` (with attachment) | Upload a permanent banner image |
| `/welcome clearimage` | `!welcome clearimage` | Remove the welcome image |
| `/welcome color <hex>` | `!welcome color <hex>` | Set the embed accent color (e.g. `#ff5733`) |
| `/welcome avatar <on/off>` | `!welcome avatar <on/off>` | Show or hide the member's avatar thumbnail |
| `/welcome toggle` | `!welcome toggle` | Enable or disable welcome messages |
| `/welcome preview` | `!welcome preview` | See the welcome message privately |
| `/welcome test` | `!welcome test` | Post a test welcome in the welcome channel |

**Placeholders:** `{user}` (ping), `{username}` (display name), `{server}` (server name), `{count}` (member count).

### Moderation

| Command | Prefix | Permission | Description |
|---------|--------|------------|-------------|
| `/warn @member reason` | `!warn @member reason` | Moderate Members | Warn a member |
| `/warnings @member` | `!warnings @member` | Moderate Members | View warnings |
| `/clearwarns @member` | `!clearwarns @member` | Administrator | Clear all warnings |
| `/timeout @member 10m [reason]` | `!timeout @member 10m [reason]` | Moderate Members | Timeout (30s, 10m, 2h, 1d, max 28d) |
| `/untimeout @member` | `!untimeout @member` | Moderate Members | Remove timeout |
| `/kick @member [reason]` | `!kick @member [reason]` | Kick Members | Kick from server |
| `/ban @user [reason] [delete_days]` | `!ban @user [reason] [days]` | Ban Members | Ban (works for absent users) |
| `/unban <user_id>` | `!unban <user_id>` | Ban Members | Unban by numeric ID |
| `/purge <1-100> [@member]` | `!purge <1-100> [@member]` | Manage Messages | Delete messages |
| `/slowmode <0-21600>` | `!slowmode <seconds>` | Manage Channels | Set slowmode in seconds |
| `/lock` | `!lock` | Manage Channels | Lock the current channel |
| `/unlock` | `!unlock` | Manage Channels | Unlock the current channel |
| `/modlog #channel` | `!modlog #channel` | Manage Server | Set the mod-log channel |

**Warning escalation:**
- **3 warnings** → 1-hour timeout
- **5 warnings** → Kick
- **7 warnings** → Ban

### Automod (`/automod`, `/antispam`, `/antilink`, `/antiword` — Manage Server)

#### General Automod (`/automod`)
| Command | Description |
|---------|-------------|
| `/automod` | Overview of all automod modules |
| `/automod toggle <rule>` | Toggle: master switch, invites, spam, blocked words, mass mentions |
| `/automod mentionlimit <number>` | Set mass-mention threshold (default 5) |
| `/automod punishment configure <module> <add/remove>` | Configure punishments: delete, timeout, kick, ban |

#### Anti-Spam (`/antispam`)
| Command | Description |
|---------|-------------|
| `/antispam` | Check status & active configuration |
| `/antispam enable` / `disable` | Toggle anti-spam detection |
| `/antispam condition` | Interactive modal to set message count & time window |
| `/antispam wl add <@user/@role>` | Whitelist a user or role from anti-spam |
| `/antispam wl remove <@user/@role>` | Remove user/role from anti-spam whitelist |
| `/antispam wl list` | View whitelisted users and roles |

#### Anti-Link (`/antilink`)
| Command | Description |
|---------|-------------|
| `/antilink` | Check status |
| `/antilink enable` / `disable` | Toggle anti-link detection |
| `/antilink wl add <@user/@role>` | Whitelist a user or role from anti-link |
| `/antilink wl remove <@user/@role>` | Remove user/role from anti-link whitelist |
| `/antilink wl list` | View whitelisted users and roles |

#### Anti-Word (`/antiword`)
| Command | Description |
|---------|-------------|
| `/antiword` | Check status |
| `/antiword enable` / `disable` | Toggle anti-word filter |
| `/antiword add <word>` | Block a word (homoglyph and zero-width resistant) |
| `/antiword remove <word>` | Unblock a word |
| `/antiword list` | List all blocked words |
| `/antiword wl add <@user/@role>` | Whitelist a user or role from anti-word |
| `/antiword wl remove <@user/@role>` | Remove user/role from anti-word whitelist |
| `/antiword wl list` | View whitelisted users and roles |

---

### Antinuke & Antiraid (`/antinuke`, `/antiraid` — Server Owner / Admins)

#### Antinuke (`/antinuke` or `!antinuke`)
| Command | Description |
|---------|-------------|
| `/antinuke` | View antinuke status and guide |
| `/antinuke enable` / `disable` | Toggle antinuke protection |
| `/antinuke setup` | Interactive wizard to set up protection and log channels |
| `/antinuke status` | Detailed configuration status |
| `/antinuke logging #channel` | Set dedicated antinuke alert channel |
| `/antinuke punishment <ban/kick>` | Set default punishment for nukers |
| `/antinuke strict <on/off>` | Strict mode: single action triggers punishment immediately |
| `/antinuke panic` | Emergency lockdown: freeze permissions and lock channels |
| `/antinuke recover` | Restore permissions after an incident |
| `/antinuke owner add/remove/list/reset` | Manage protected antinuke owners |
| `/antinuke whitelist add/remove/show/reset` | Manage whitelisted members |
| `/antinuke wlrole add/remove/list/reset` | Manage whitelisted roles |

#### Antiraid (`/antiraid` or `!antiraid`)
| Command | Description |
|---------|-------------|
| `/antiraid` | View antiraid status and thresholds |
| `/antiraid enable` / `disable` | Toggle mass-join raid protection |
| `/antiraid threshold <count>` | Set mass-join trigger threshold |
| `/antiraid action <kick/ban>` | Set action taken against raiders |
| `/antiraid lockdown <on/off>` | Temporarily block all joins |
| `/antiraid age_limit <days>` | Kick/ban accounts newer than specified age |
| `/antiraid avatar_check <on/off>` | Block default avatar accounts during raids |
| `/antiraid delete_invites <on/off>` | Auto-delete active invites during an active raid |
| `/antiraid verification <on/off>` | Temporarily upgrade guild verification level during raids |

---

### Voice

| Command | Permission | Description |
|---------|-----------|-------------|
| `/vckick @member` | Move Members | Disconnect from voice |
| `/vcremove @member` | Move Members + Manage Channels | Disconnect and block from rejoining |
| `/vcallow @member #channel` | Move Members + Manage Channels | Undo vcremove |
| `/vcpull @member` | Move Members | Pull into your voice channel |

---

### No-Prefix & Premium (`/noprefix`, `/premium` — Developers & Bot Owners)

Allows granting users No-Prefix command invocation privileges (meaning they can run commands like `antinuke`, `automod`, `welcome` without any prefix or slash), either in a specific server or globally across all servers, with optional durations.

| Command | Shorthand | Description |
|---------|-----------|-------------|
| `/noprefix add <@user> [server/global] [duration]` | `/addnp` or `!addnp` | Grant No-Prefix privileges (e.g. `10m`, `2h`, `7d`, `30d`, or permanent) |
| `/noprefix remove <@user> [server/global/both]` | `/remnp` or `!remnp` | Revoke No-Prefix privileges |
| `/noprefix list` | `/listnp` or `!listnp` | View active No-Prefix users with expiration timers |
| `/premium add <user/server> [scope] [duration]` | `/addpremium` | Grant Premium status to a user or server |
| `/premium remove [user/server]` | `/rempremium` | Revoke Premium status |
| `/premium list` | `/listpremium` | View active Premium subscriptions |

---

## Files Structure

| File | Purpose |
|------|---------|
| `bot.py` | Main application entry point, welcome system, moderation, dynamic No-Prefix resolver, and voice |
| `cogs/antinuke.py` | Comprehensive Antinuke and Antiraid protection system |
| `cogs/automod.py` | Enhanced Automod (anti-spam, anti-link, anti-word, mass-mentions, whitelists) |
| `cogs/noprefix.py` | No-Prefix (`/noprefix`, `/addnp`, `/remnp`, `/listnp`) and Premium management cog |
| `cogs/help.py` | Interactive help desk cog with category dropdowns, navigation buttons & default `!` prefix |
| `cogs/emoji_manager.py` | Interactive emoji management commands (`/emojis list`, `/emojis view`) |
| `emojis.py` | Dynamic emoji manager that loads custom Discord or Unicode emojis |
| `emojis.json` / `emoji.json` | JSON configuration mapping for 58+ bot emojis |
| `EMOJIS.md` | Visual catalog, Unicode points, and preview guide for all bot emojis |
| `upload_emojis.py` | Automated batch uploader for the 41 custom neon emojis into Discord servers |
| `utils/np_db.py` | SQLite persistence and duration parser for No-Prefix and Premium privileges |
| `utils/permissions.py` | Owner, developer, and permission checks |
| `utils/emoji_fallback.py` | Fallback emoji resolver |
| `requirements.txt` | Python dependencies (`discord.py`, `python-dotenv`, `aiosqlite`) |
| `.env.example` | Template for bot token and configuration |
| `.env` | Your actual token and owner IDs (do not commit) |
| `data.json` | Persistent welcome settings & warning records (per guild) |
| `bot.db` | SQLite database for Antinuke, Automod, No-Prefix, and Premium records |
| `banners/` | Directory for uploaded custom welcome banners |

