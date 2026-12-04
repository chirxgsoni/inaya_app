# 🎨 Discord Bot Emojis Reference

This document catalogs every emoji used throughout the bot across **Moderation**, **Welcome System**, **Automod**, **Antinuke**, **Antiraid**, and **Voice Control**.

---

## 📋 Table of Contents

- [1. System & Action Emojis](#1-system--action-emojis)
- [2. Dynamic Keyed Emojis (`get_emoji`)](#2-dynamic-keyed-emojis-get_emoji)
- [3. Feature & Module Breakdown](#3-feature--module-breakdown)
  - [Moderation & Warning Escalation](#moderation--warning-escalation)
  - [Antinuke & Anti-Raid System](#antinuke--anti-raid-system)
  - [Automod Protection](#automod-protection)
  - [Welcome System](#welcome-system)
  - [Voice Channel Tools](#voice-channel-tools)
- [4. Custom Discord Emojis (Optional Replacement)](#4-custom-discord-emojis-optional-replacement)

---

## 1. System & Action Emojis

These emojis are directly rendered in message responses, command feedbacks, embed headers, and interactive UI components:

| Emoji | Preview / Appearance | Unicode Name | Code Point | Primary Usage Context |
| :---: | :--- | :--- | :--- | :--- |
| **✅** | White Heavy Check Mark | `WHITE HEAVY CHECK MARK` | `U+2705` | Success confirmations, enabled features, settings updated |
| **❌** | Cross Mark | `CROSS MARK` | `U+274C` | Error alerts, permission refusals, invalid parameters |
| **⚠️** | Warning Sign | `WARNING SIGN` | `U+26A0` | Member warnings, automod trip notifications, audit alerts |
| **🛡️** | Shield | `SHIELD` | `U+1F6E1` | Antinuke status, protection triggers, security banners |
| **🚨** | Police Car Revolving Light | `POLICE CARS REVOLVING LIGHT` | `U+1F6A8` | Emergency panic lockdown, raid detection trigger |
| **🤖** | Robot Face | `ROBOT FACE` | `U+1F916` | Automod overview embeds and status |
| **👑** | Crown | `CROWN` | `U+1F451` | Server owner, protected antinuke owners |
| **⚙️** | Gear | `GEAR` | `U+2699` | Configuration modals, condition views, settings |
| **🗑️** | Wastebasket | `WASTEBASKET` | `U+1F5D1` | Message purges, channel deletion alerts, delete punishment |
| **🔨** | Hammer | `HAMMER` | `U+1F528` | Member bans, escalation ban (warning #7) |
| **👢** | Woman's Boots | `WOMANS BOOTS` | `U+1F462` | Member kicks, escalation kick (warning #5), anti-bot kicks |
| **🔇** | Mute Speaker | `SPEAKER WITH CANCELLATION STROKE` | `U+1F507` | Timeouts, mute punishments, VC kicks, escalation timeout (#3) |
| **🔊** | Loud Speaker | `SPEAKER WITH THREE SOUND WAVES` | `U+1F50A` | Untimeout notifications |
| **🔒** | Closed Lock | `LOCK` | `U+1F512` | Channel locks, permission overwrites |
| **🔓** | Open Lock | `OPEN LOCK` | `U+1F513` | Channel unlocks, unbans |
| **🚫** | No Entry Sign | `NO ENTRY SIGN` | `U+1F6AB` | VC remove (blocked from rejoining), bad word filter |
| **🔗** | Link Symbol | `LINK SYMBOL` | `U+1F517` | Antilink detection, invite filter alerts |
| **🐌** | Snail | `SNAIL` | `U+1F40C` | Channel slowmode adjustment logs |
| **🧹** | Broom | `BROOM` | `U+1F9F9` | Warning clear action (`/clearwarns`) |
| **🎭** | Performing Arts | `PERFORMING ARTS` | `U+1F3AD` | Whitelisted roles listing |
| **👤** | Bust in Silhouette | `BUST IN SILHOUETTE` | `U+1F464` | Whitelisted users listing, member targets |
| **📜** | Scroll | `SCROLL` | `U+1F4DC` | Logging channel configuration, modlog embeds |
| **💡** | Electric Light Bulb | `ELECTRIC LIGHT BULB` | `U+1F4A1` | Helpful usage tips and recommendations |
| **🌐** | Globe with Meridians | `GLOBE WITH MERIDIANS` | `U+1F310` | Global settings, default server notifications |
| **🏆** | Trophy | `TROPHY` | `U+1F3C6` | Top moderators / audit indicators |
| **⏰** | Alarm Clock | `ALARM CLOCK` | `U+23F0` | Raid cooldowns and time window counters |
| **📈** | Chart Upwards | `CHART WITH UPWARDS TREND` | `U+1F4C8` | Join spike detection during antiraid |
| **📉** | Chart Downwards | `CHART WITH DOWNWARDS TREND` | `U+1F4C9` | Raid mitigation recovery metrics |
| **💥** | Collision | `COLLISION SYMBOL` | `U+1F4A5` | Immediate strike / mass deletion detection |
| **➕** | Plus Sign | `HEAVY PLUS SIGN` | `U+2795` | Role or channel creation tracking |
| **🖼️** | Frame with Picture | `FRAME WITH PICTURE` | `U+1F5BC` | Avatar check during antiraid |
| **⚡** | High Voltage | `HIGH VOLTAGE SIGN` | `U+26A1` | Quick-action / no-prefix indicators |
| **🔎** | Magnifying Glass | `RIGHT-POINTING MAGNIFYING GLASS`| `U+1F50E` | Audit-log actor searches |
| **✏️** | Pencil | `PENCIL` | `U+270F` | Channel/role update detections |
| **🧩** | Puzzle Piece | `JIGSAW PUZZLE PIECE` | `U+1F9E9` | Command guide and module components |
| **🧰** | Toolbox | `TOOLBOX` | `U+1F9F0` | Voice and moderation utilities |

---

## 2. Dynamic Keyed Emojis (`get_emoji`)

The bot includes an emoji abstraction helper located in [`utils/emoji_fallback.py`](file:///c:/Chirag/bots/inaya_bot/utils/emoji_fallback.py). Any cog can call `get_emoji("key")`:

| Lookup Key | Resolved Emoji | Meaning / Usage in Code |
| :--- | :---: | :--- |
| `"antinuke"` | 🛡️ | Antinuke headers, server protection embeds |
| `"security"` | 🛡️ | General security & antispam status |
| `"automod"` | 🤖 | Automod system overview embed title |
| `"success"` | ✅ | Successful operations, enabled status |
| `"error"` | ❌ | Errors, denied access, disabled status |
| `"emergency"` | 🚨 | Antiraid detection, lockdown activation |
| `"owner"` | 👑 | Server owner and antinuke owner headers |
| `"roles"` | 🎭 | Role whitelisting display |
| `"profiles"` / `"rounduser"` | 👤 | Member whitelisting display |
| `"delete"` | 🗑️ | Message and channel deletion notices |
| `"lock"` | 🔒 | Channel lock notices |
| `"link"` | 🔗 | Antilink headers and warnings |
| `"settings"` | ⚙️ | Settings modals and condition buttons |
| `"logging"` | 📜 | Modlog and antinuke audit logging |
| `"general"` | 🌐 | Default server info |
| `"leaderboard"` | 🏆 | Audit rankings |
| `"bullet"` | • | Bullet points in descriptions |
| `"arrow"` | ➜ | Arrow indicators in usage guides |
| `"info"` | ℹ️ | Informational notices |
| `"commands"` | 🧩 | Command lists |
| `"edit"` | ✏️ | Update/edit events |
| `"search"` | 🔎 | Audit searches |
| `"noprefix"` | ⚡ | Special execution |
| `"utility"` | 🧰 | Utility features |
| `"kick"` | 👢 | Kick punishment label |
| `"mute"` | 🔇 | Timeout punishment label |
| `"ban"` | 🔨 | Ban punishment label |
| `"tip"` | 💡 | Interactive usage tips |

---

## 3. Feature & Module Breakdown

### Moderation & Warning Escalation
- `⚠️ Warning` — Posted when `/warn` is run or automod strikes.
- `🔇 Timeout` — Applied at Warning **#3** (1 hour) or via `/timeout`.
- `👢 Kick` — Applied at Warning **#5** or via `/kick`.
- `🔨 Ban` — Applied at Warning **#7** or via `/ban`.
- `🔓 Unban` — Logged when `/unban` is executed.
- `🔊 Untimeout` — Logged when `/untimeout` is executed.
- `🧹 Warnings Cleared` — Emitted when `/clearwarns` is run.
- `🔒 Locked` / `🔓 Unlocked` — Emitted by `/lock` and `/unlock`.
- `🐌 Slowmode` — Emitted by `/slowmode`.
- `🗑️ Purge` — Emitted by `/purge`.

### Antinuke & Anti-Raid System
- `🛡️ Antinuke` — Header on `/antinuke` and all safety alerts.
- `🚨 Antiraid` — Mass-join detection alert (`/antiraid lockdown`).
- `👑 Owner` — Antinuke owner management (`/antinuke owner`).
- `🎭 Whitelisted Roles` — Roles exempt from antinuke triggers.
- `👤 Whitelisted Users` — Members exempt from antinuke triggers.
- `💥 Strike Action` — Triggered when unauthorized deletions/bans occur.
- `🖼️ Avatar Check` — Default avatar filters enabled during raid attacks.

### Automod Protection
- `🤖 Automod` — Overview header for all automated filters.
- `🔗 Anti-Link` — Catches Discord invites, scam domains, shortened links.
- `🚫 Anti-Word` — Zero-width character and homoglyph resistant bad word filter.
- `⚡ Anti-Spam` — Detects rapid messages (default: 5 messages in 5s).
- `👥 Mass Mentions` — Detects and times out mass user/role mentions (>5).

### Welcome System
- `✅ Welcome Saved` — Emitted when `/welcome banner`, `edit`, `color`, `channel` are updated.
- `🖼️ Welcome Banner` — Uploaded custom images displayed inside welcome embeds.

### Voice Channel Tools
- `🔇 VC Kick` — `/vckick` disconnects user from active voice channel.
- `🚫 VC Remove` — `/vcremove` disconnects user AND applies `Connect=False` channel overwrite.
- `✅ VC Allow` — `/vcallow` restores connection permissions.
- `🎧 VC Pull` — `/vcpull` moves target member into caller's voice channel.

---

## 4. Custom 3D Neon Glass Emojis (Extracted & Packaged)

The 41 custom glowing pink neon glass icons extracted from the source sheets (`1.png`, `2.png`, `3.png`, `4.png`) are located in the `emojis/` directory as transparent 256x256 PNGs.

### Extracted Emojis Catalog

| File Name | Sheet | Appearance Description | Key in `emoji.json` | Fallback |
| :--- | :---: | :--- | :--- | :---: |
| `success.png` | `1.png` | Neon glowing tick checkmark | `success` | ✅ |
| `error.png` | `1.png` | Neon glowing X cross | `error` | ❌ |
| `warning.png` | `1.png` | Neon triangular caution mark | `warning` / `warn` | ⚠️ |
| `antinuke.png` | `1.png` | Glowing security crest shield | `antinuke` / `security` | 🛡️ |
| `emergency.png` | `1.png` | Flashing beacon / siren | `emergency` / `panic` | 🚨 |
| `antiraid.png` | `1.png` | Hexagonal fortress badge | `antiraid` | 🚨 |
| `automod.png` | `1.png` | Glass visor bot head | `automod` | 🤖 |
| `owner.png` | `1.png` | 3D imperial neon crown | `owner` | 👑 |
| `settings.png` | `1.png` | Beveled mechanical cogwheel | `settings` / `config` | ⚙️ |
| `delete.png` | `1.png` | Neon wastebasket bin | `delete` / `purge` | 🗑️ |
| `ban.png` | `1.png` | Heavy ban hammer | `ban` / `hammer` | 🔨 |
| `kick.png` | `2.png` | Winged combat boot | `kick` / `boots` | 👢 |
| `mute.png` | `2.png` | Speaker with diagonal slash | `mute` / `timeout` | 🔇 |
| `untimeout.png` | `2.png` | Resonating audio speaker | `untimeout` | 🔊 |
| `lock.png` | `2.png` | Shackle padlock closed | `lock` | 🔒 |
| `unlock.png` | `2.png` | Shackle padlock open | `unlock` / `unban` | 🔓 |
| `link.png` | `2.png` | Interlocking hyper-links | `link` / `antilink` | 🔗 |
| `slowmode.png` | `2.png` | Glowing turbo snail shell | `slowmode` | 🐌 |
| `clearwarns.png` | `2.png` | Whispering bristles broom | `clearwarns` | 🧹 |
| `roles.png` | `2.png` | Dual theatrical drama masks | `roles` | 🎭 |
| `profiles.png` | `3.png` | User silhouette avatar card | `profiles` / `rounduser` | 👤 |
| `logging.png` | `3.png` | Unfurled parchment roll | `logging` / `log` | 📜 |
| `tip.png` | `3.png` | Illuminated filament bulb | `tip` | 💡 |
| `general.png` | `3.png` | Neon gridded planet sphere | `general` / `global` | 🌐 |
| `leaderboard.png`| `3.png` | Championship trophy cup | `leaderboard` / `trophy` | 🏆 |
| `alarm.png` | `3.png` | Twin-bell alarm clock | `alarm` | ⏰ |
| `spike.png` | `3.png` | Uptrending analytical chart | `spike` | 📈 |
| `recovery.png` | `3.png` | Restorative health cross | `recovery` | 📉 |
| `strike.png` | `3.png` | Geometric diamond crystal | `strike` | 💥 |
| `plus.png` | `3.png` | Bold mathematical plus | `plus` | ➕ |
| `avatar.png` | `4.png` | Framed landscape photo card | `avatar` | 🖼️ |
| `noprefix.png` | `4.png` | High-voltage electric bolt | `noprefix` | ⚡ |
| `search.png` | `4.png` | Glass convex magnifying lens | `search` | 🔎 |
| `edit.png` | `4.png` | Diagonal stylus pen / pencil | `edit` | ✏️ |
| `commands.png` | `4.png` | Interlocking jigsaw piece | `commands` | 🧩 |
| `utility.png` | `4.png` | Metal mechanic wrench tool | `utility` | 🧰 |
| `info.png` | `4.png` | Circled info glyph `(i)` | `info` | ℹ️ |
| `members.png` | `4.png` | Clustered dual-person group | `user` / `member` | 👥 |
| `voice.png` | `4.png` | Studio broadcast microphone | `voice` | 🎙️ |
| `bullet.png` | `4.png` | Pink dot bullet indicator | `bullet` | • |
| `arrow.png` | `4.png` | Forward chevrons pointer | `arrow` / `point` | ➜ |

---

## 5. Automated Upload & Integration (`upload_emojis.py`)

To upload all 41 transparent PNGs directly into your Discord server and bind them into `emojis.json` and `emoji.json`:

```bash
# Upload all 41 emojis from emojis/ to your Discord guild
python upload_emojis.py --guild-id YOUR_GUILD_ID
```

The script:
1. Connects to Discord using your bot token in `.env`.
2. Inspects existing guild emojis to prevent duplicates.
3. Uploads each transparent 256x256 PNG as `ani_<name>`.
4. Automatically updates `emojis.json` and `emoji.json` with `<:ani_<name>:<id>>`.
5. The running bot immediately renders the custom glowing icons without requiring a code edit!


