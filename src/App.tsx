import React, { useState } from 'react';
import {
  WelcomeConfig,
  MemberProfile,
  AutomodConfig,
  AntinukeConfig,
  AuditLogEntry,
  SimulatedMessage,
  evaluateWarningEscalation,
  evaluateAutomodMessage,
  formatWelcomePlaceholders,
} from './utils/botEngine';
import {
  INITIAL_WELCOME_CONFIG,
  INITIAL_MEMBERS,
  INITIAL_AUTOMOD_CONFIG,
  INITIAL_ANTINUKE_CONFIG,
  INITIAL_AUDIT_LOGS,
  EMOJI_CATALOG,
} from './utils/seedData';
import { WelcomeView } from './components/WelcomeView';
import { ModerationView } from './components/ModerationView';
import { AutomodView } from './components/AutomodView';
import { AntinukeView } from './components/AntinukeView';
import { NoPrefixView } from './components/NoPrefixView';
import { EmojiCatalogView } from './components/EmojiCatalogView';
import { SimulatorView } from './components/SimulatorView';

type ActiveTab = 'simulator' | 'welcome' | 'moderation' | 'automod' | 'antinuke' | 'noprefix' | 'emojis';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');
  const [welcomeConfig, setWelcomeConfig] = useState<WelcomeConfig>(INITIAL_WELCOME_CONFIG);
  const [members, setMembers] = useState<MemberProfile[]>(INITIAL_MEMBERS);
  const [automodConfig, setAutomodConfig] = useState<AutomodConfig>(INITIAL_AUTOMOD_CONFIG);
  const [antinukeConfig, setAntinukeConfig] = useState<AntinukeConfig>(INITIAL_ANTINUKE_CONFIG);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const [slowmodeSeconds, setSlowmodeSeconds] = useState<number>(5);
  const [isChannelLocked, setIsChannelLocked] = useState<boolean>(false);
  const [modlogChannel, setModlogChannel] = useState<string>('#mod-audit-log');

  const [messages, setMessages] = useState<SimulatedMessage[]>([
    {
      id: 'msg-init-1',
      authorName: 'NeverMore',
      authorRole: 'Bot · Interactive Help Desk',
      isBot: true,
      timestamp: '14:20',
      content: '',
      embed: {
        title: 'NeverMore Moderation & Security Suite Ready',
        description:
          'All 6 core cogs loaded: WelcomeCog, Moderation, Automod, AntiNuke & AntiRaid, NoPrefix & Premium, and EmojiManager (45 custom neon glass icons).\n\nTry running `/help`, `!antinuke status`, `/automod`, `/welcome preview`, or test No-Prefix commands below.',
        color: '#e11d48',
        fields: [
          { name: 'Invocation Modes', value: 'Slash (/), Prefix (!), or No-Prefix' },
          { name: 'Escalation Rules', value: '3 Warns -> 1h Mute · 5 -> Kick · 7 -> Ban' },
        ],
        footer: 'NeverMore Bot Console · Port 3000 Active',
      },
    },
  ]);

  const nowTime = () => {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  };

  const pushAuditLog = (
    module: AuditLogEntry['module'],
    title: string,
    actor: string,
    target: string,
    action: string,
    severity: AuditLogEntry['severity'] = 'nominal'
  ) => {
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTime(),
        module,
        title,
        actor,
        target,
        action,
        severity,
      },
      ...prev,
    ]);
  };

  const handleWarnMember = (memberId: string, reason: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        const updatedWarns = [
          ...m.warnings,
          { id: `w-${Date.now()}`, mod: 'Console Moderator', reason, time: Math.floor(Date.now() / 1000) },
        ];
        const escalation = evaluateWarningEscalation(updatedWarns.length);
        pushAuditLog(
          'Moderation',
          `Warning #${updatedWarns.length} Issued`,
          'Console Moderator',
          m.displayName,
          `Reason: "${reason}" · Auto-Action: ${escalation.action}`,
          updatedWarns.length >= 5 ? 'alert' : 'warning'
        );
        return {
          ...m,
          warnings: updatedWarns,
          status: escalation.status,
        };
      })
    );
  };

  const handleClearWarnings = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, warnings: [], status: 'Active' } : m))
    );
    if (target) {
      pushAuditLog(
        'Moderation',
        'Warnings Cleared (/clearwarns)',
        'Console Moderator',
        target.displayName,
        'Reset warning counter to 0 and restored Active status.',
        'nominal'
      );
    }
  };

  const handleTimeoutMember = (memberId: string, duration: string, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, status: 'Timed Out', timeoutUntil: duration } : m
      )
    );
    if (target) {
      pushAuditLog(
        'Moderation',
        `Member Timed Out (${duration})`,
        'Console Moderator',
        target.displayName,
        `Reason: ${reason}`,
        'warning'
      );
    }
  };

  const handleUntimeoutMember = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, status: 'Active', timeoutUntil: undefined } : m
      )
    );
    if (target) {
      pushAuditLog(
        'Moderation',
        'Timeout Removed (/untimeout)',
        'Console Moderator',
        target.displayName,
        'Communication privileges restored.',
        'nominal'
      );
    }
  };

  const handleKickMember = (memberId: string, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, status: 'Kicked', voiceChannel: null } : m
      )
    );
    if (target) {
      pushAuditLog(
        'Moderation',
        'Member Kicked (/kick)',
        'Console Moderator',
        target.displayName,
        `Reason: ${reason}`,
        'alert'
      );
    }
  };

  const handleBanMember = (memberId: string, reason: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === memberId ? { ...m, status: 'Banned', voiceChannel: null } : m
      )
    );
    if (target) {
      pushAuditLog(
        'Moderation',
        'Member Banned (/ban)',
        'Console Moderator',
        target.displayName,
        `Reason: ${reason}`,
        'alert'
      );
    }
  };

  const handleUnbanMember = (memberId: string) => {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, status: 'Active' } : m))
    );
    if (target) {
      pushAuditLog(
        'Moderation',
        'User Unbanned (/unban)',
        'Console Moderator',
        target.displayName,
        `Unbanned numeric ID ${target.id}.`,
        'nominal'
      );
    }
  };

  const handleVoiceAction = (
    memberId: string,
    action: 'vckick' | 'vcremove' | 'vcallow' | 'vcpull'
  ) => {
    const target = members.find((m) => m.id === memberId);
    if (!target) return;
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        if (action === 'vckick') return { ...m, voiceChannel: null };
        if (action === 'vcremove') {
          const ch = m.voiceChannel || 'General Voice';
          return {
            ...m,
            voiceChannel: null,
            voiceBlockedChannels: Array.from(new Set([...m.voiceBlockedChannels, ch])),
          };
        }
        if (action === 'vcallow') return { ...m, voiceBlockedChannels: [] };
        if (action === 'vcpull') return { ...m, voiceChannel: 'Staff Lounge' };
        return m;
      })
    );
    pushAuditLog(
      'Voice',
      `Voice Command /${action}`,
      'Console Moderator',
      target.displayName,
      `Executed /${action} on ${target.displayName}.`,
      action === 'vcremove' ? 'warning' : 'nominal'
    );
  };

  const handleExecuteCommand = (rawInput: string, callerId: string) => {
    const caller = members.find((m) => m.id === callerId) || members[0];
    const userMsg: SimulatedMessage = {
      id: `msg-u-${Date.now()}`,
      authorName: caller.displayName,
      authorRole: caller.role,
      isBot: false,
      timestamp: nowTime().slice(0, 5),
      content: rawInput,
    };

    const isSlash = rawInput.startsWith('/');
    const isPrefix = rawInput.startsWith('!');
    const hasNoPrefix = caller.noPrefixScope !== 'none';

    // Check Automod first if regular message or unprivileged non-command
    if (!isSlash && !isPrefix && !hasNoPrefix) {
      const autoEval = evaluateAutomodMessage(rawInput, automodConfig, 0);
      if (autoEval.triggered) {
        pushAuditLog(
          'Automod',
          `Automod ${autoEval.module} Triggered`,
          caller.displayName,
          '#general-chat',
          autoEval.reason || 'Automod rule violation',
          'warning'
        );
        setMessages((prev) => [
          ...prev,
          userMsg,
          {
            id: `msg-b-${Date.now() + 1}`,
            authorName: 'NeverMore',
            authorRole: 'Bot · Automod Guard',
            isBot: true,
            timestamp: nowTime().slice(0, 5),
            content: `⚠️ @${caller.username}, ${autoEval.reason}`,
            embed: {
              title: 'Automod Sanction Applied',
              description: `Message deleted and 10m timeout applied.\nNormalized string: \`${autoEval.normalizedText}\``,
              color: '#f59e0b',
            },
          },
        ]);
        return;
      }
    }

    const cleanCmd = rawInput.replace(/^[/!]/, '').trim();
    const parts = cleanCmd.split(/\s+/);
    const root = (parts[0] || '').toLowerCase();

    let botReply: SimulatedMessage['embed'] = {
      title: 'NeverMore Command Executed',
      description: `Executed \`${rawInput}\` as **${caller.displayName}**.`,
      color: '#2b2d31',
    };

    if (!isSlash && !isPrefix && !hasNoPrefix) {
      botReply = {
        title: 'Prefix Required',
        description: `**${caller.displayName}** does not have No-Prefix privileges. Use \`!${cleanCmd}\` or \`/${cleanCmd}\`, or grant No-Prefix via \`/addnp\`.`,
        color: '#ef4444',
      };
    } else if (root === 'help') {
      botReply = {
        title: 'NeverMore Interactive Help Desk',
        description:
          'Select a command category below or run any hybrid command with `/` or `!`:',
        color: '#e11d48',
        fields: [
          { name: 'Welcome (/welcome)', value: 'channel, edit, banner, clearimage, color, avatar, toggle, preview, test' },
          { name: 'Moderation', value: 'warn, warnings, clearwarns, timeout, untimeout, kick, ban, unban, purge, slowmode, lock, unlock, modlog' },
          { name: 'Automod (/automod)', value: 'toggle, mentionlimit, punishment, /antispam, /antilink, /antiword' },
          { name: 'Security (/antinuke)', value: 'enable, disable, setup, status, strict, panic, recover, owner, whitelist, /antiraid' },
          { name: 'Voice & No-Prefix', value: 'vckick, vcremove, vcallow, vcpull, /noprefix, /addnp, /remnp, /listnp, /premium' },
        ],
        footer: `Default Prefix: ! · Slash Commands: / · Active No-Prefix Users: ${members.filter((m) => m.noPrefixScope !== 'none').length}`,
      };
    } else if (root === 'antinuke' || root === 'an') {
      botReply = {
        title: 'Antinuke Security Status',
        description: `**Protection:** ${antinukeConfig.enabled ? 'Enabled' : 'Disabled'}\n**Strict Mode:** ${antinukeConfig.strictMode ? 'Active (1 action = instant punishment)' : 'Standard sliding window'}\n**Default Punishment:** \`${antinukeConfig.punishment.toUpperCase()}\`\n**Log Channel:** \`${antinukeConfig.logChannel}\``,
        color: '#e11d48',
        fields: [
          { name: 'Thresholds (10s window)', value: `channel_delete: ${antinukeConfig.thresholds.channel_delete} · role_delete: ${antinukeConfig.thresholds.role_delete} · member_ban: ${antinukeConfig.thresholds.member_ban}` },
          { name: 'Antiraid Shield', value: `${antinukeConfig.antiraid.enabled ? 'Enabled' : 'Disabled'} (${antinukeConfig.antiraid.threshold} joins/10s · Min Age: ${antinukeConfig.antiraid.ageLimitDays}d)` },
        ],
      };
    } else if (root === 'automod' || root === 'antispam' || root === 'antilink' || root === 'antiword') {
      botReply = {
        title: 'Automod System Overview',
        description: `**Master Switch:** ${automodConfig.enabled ? 'Enabled' : 'Disabled'}\n• **Anti-Spam:** ${automodConfig.antispamEnabled ? 'On' : 'Off'} (\`${automodConfig.spamMaxMessages}\` msgs in \`${automodConfig.spamInterval}s\`)\n• **Anti-Link:** ${automodConfig.antilinkEnabled ? 'On' : 'Off'}\n• **Anti-Word:** ${automodConfig.antiwordEnabled ? 'On' : 'Off'} (${automodConfig.badwords.length} blocked terms)\n• **Mass-Mentions:** ${automodConfig.antimentionsEnabled ? 'On' : 'Off'} (limit: \`${automodConfig.mentionLimit}\`)`,
        color: '#e11d48',
      };
    } else if (root === 'welcome') {
      const ctx = {
        userMention: `@${caller.username}`,
        username: caller.displayName,
        server: 'NeverMore Sanctuary',
        count: 1428,
      };
      botReply = {
        title: formatWelcomePlaceholders(welcomeConfig.title, ctx, true),
        description: formatWelcomePlaceholders(welcomeConfig.description, ctx, false),
        color: welcomeConfig.color,
        footer: formatWelcomePlaceholders(welcomeConfig.footer, ctx, true),
      };
    } else if (root === 'listnp' || root === 'noprefix' || root === 'np') {
      const npUsers = members.filter((m) => m.noPrefixScope !== 'none');
      botReply = {
        title: `No-Prefix Users (${npUsers.length})`,
        description: npUsers
          .map((u) => `> \`${u.id}\` — **${u.displayName}** (${u.noPrefixScope.toUpperCase()} | ${u.noPrefixExpires})`)
          .join('\n'),
        color: '#2b2d31',
      };
    } else if (root === 'warn') {
      const targetName = (parts[1] || 'Vortex').replace(/^@/, '').toLowerCase();
      const target =
        members.find(
          (m) =>
            m.displayName.toLowerCase().includes(targetName) ||
            m.username.toLowerCase().includes(targetName)
        ) || members[3];
      const reason = parts.slice(2).join(' ') || 'Rule violation';
      if (target.role === 'Developer' || target.role === 'Owner') {
        botReply = {
          title: 'Hierarchy Protection',
          description: `You cannot target **${target.displayName}** (Developer/Owner immunity).`,
          color: '#ef4444',
        };
      } else {
        handleWarnMember(target.id, reason);
        const newCount = target.warnings.length + 1;
        const esc = evaluateWarningEscalation(newCount);
        botReply = {
          title: 'Member Warned',
          description: `**${target.displayName}** warned (#${newCount}). Reason: ${reason}\nAuto-Escalation: **${esc.action}**`,
          color: '#f59e0b',
        };
      }
    } else if (root === 'warnings' || root === 'warns') {
      const targetName = (parts[1] || 'Vortex').replace(/^@/, '').toLowerCase();
      const target =
        members.find(
          (m) =>
            m.displayName.toLowerCase().includes(targetName) ||
            m.username.toLowerCase().includes(targetName)
        ) || members[3];
      botReply = {
        title: `Warnings for ${target.displayName} (${target.warnings.length})`,
        description:
          target.warnings.length === 0
            ? 'No active warnings on record.'
            : target.warnings.map((w, i) => `**${i + 1}.** ${w.reason} (by ${w.mod})`).join('\n'),
        color: '#2b2d31',
      };
    } else if (root === 'emojis') {
      botReply = {
        title: `Custom 3D Neon Glass Emojis (${EMOJI_CATALOG.length})`,
        description: EMOJI_CATALOG.slice(0, 12)
          .map((e) => `${e.fallback} \`ani_${e.name}\` (\`${e.discordId}\`)`)
          .join(' · ') + ' ...and 33 more in the Emojis tab.',
        color: '#e11d48',
      };
    }

    setMessages((prev) => [
      ...prev,
      userMsg,
      {
        id: `msg-b-${Date.now() + 1}`,
        authorName: 'NeverMore',
        authorRole: 'Bot',
        isBot: true,
        timestamp: nowTime().slice(0, 5),
        content: '',
        embed: botReply,
      },
    ]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800 bg-slate-950/90 sticky top-0 z-30 backdrop-blur">
        {/* Zone 1: Single text element brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('simulator');
          }}
          className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          NeverMore Bot Console
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeTab === 'simulator' ? 'text-white border-b-2 border-rose-500' : ''
            }`}
          >
            Command Center
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('welcome')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeTab === 'welcome' ? 'text-white border-b-2 border-rose-500' : ''
            }`}
          >
            Welcome Studio
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('moderation')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeTab === 'moderation' ? 'text-white border-b-2 border-rose-500' : ''
            }`}
          >
            Moderation
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('automod')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeTab === 'automod' ? 'text-white border-b-2 border-rose-500' : ''
            }`}
          >
            Automod
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('antinuke')}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 pb-0.5 ${
              activeTab === 'antinuke' ? 'text-white border-b-2 border-rose-500' : ''
            }`}
          >
            Antinuke Shield
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveTab('simulator');
              handleExecuteCommand('/help', members[0].id);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Launch Help Desk
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-8 space-y-8">
        {/* Hero Summary & Secondary Module Switcher */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono text-rose-400">
              Discord.py 2.4 Architecture · Hybrid Slash &amp; Dynamic Prefix Engine
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              NeverMore Moderation, Antinuke &amp; Welcome Control Plane
            </h1>
            <p className="text-sm text-slate-400">
              Interactive configuration and real-time simulation for all NeverMore bot modules: strict 3/5/7 warning escalation, homoglyph-resistant Automod, zero-delay Antinuke recovery, No-Prefix SQLite privileges, and 45 custom 3D neon glass emojis.
            </p>
          </div>

          {/* All 7 Module Tabs Accessible on Desktop & Mobile */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-900 border border-slate-800 rounded-xl">
            {(
              [
                { id: 'simulator', label: 'Simulator' },
                { id: 'welcome', label: 'Welcome' },
                { id: 'moderation', label: 'Moderation & Voice' },
                { id: 'automod', label: 'Automod' },
                { id: 'antinuke', label: 'Antinuke & Raid' },
                { id: 'noprefix', label: 'No-Prefix & Premium' },
                { id: 'emojis', label: `Emojis (${EMOJI_CATALOG.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* High-Density KPI Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Antinuke &amp; Raid Shield</div>
              <div className="text-lg font-bold text-white mt-1 font-mono tabular-nums">
                {antinukeConfig.panicLockdown
                  ? 'PANIC LOCKDOWN'
                  : antinukeConfig.enabled
                  ? 'STRICT ACTIVE'
                  : 'STANDBY'}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Punishment: {antinukeConfig.punishment.toUpperCase()}
              </div>
            </div>
            <img
              src="/emojis/antinuke.png"
              alt="Antinuke"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Automod Filters</div>
              <div className="text-lg font-bold text-white mt-1 font-mono tabular-nums">
                {automodConfig.badwords.length} Blocked Terms
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                Spam: {automodConfig.spamMaxMessages}/{automodConfig.spamInterval}s · Mentions: {automodConfig.mentionLimit}
              </div>
            </div>
            <img
              src="/emojis/automod.png"
              alt="Automod"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">No-Prefix &amp; Premium</div>
              <div className="text-lg font-bold text-white mt-1 font-mono tabular-nums">
                {members.filter((m) => m.noPrefixScope !== 'none').length} NP ·{' '}
                {members.filter((m) => m.isPremium).length} Prem
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Dynamic get_prefix() active</div>
            </div>
            <img
              src="/emojis/noprefix.png"
              alt="No-Prefix"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Active Warnings &amp; Logs</div>
              <div className="text-lg font-bold text-white mt-1 font-mono tabular-nums">
                {members.reduce((acc, m) => acc + m.warnings.length, 0)} Warnings
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {auditLogs.length} events in {modlogChannel}
              </div>
            </div>
            <img
              src="/emojis/warning.png"
              alt="Warnings"
              referrerPolicy="no-referrer"
              className="w-9 h-9 object-contain"
            />
          </div>
        </section>

        {/* Active Module Workspace */}
        <section>
          {activeTab === 'simulator' && (
            <SimulatorView
              messages={messages}
              auditLogs={auditLogs}
              welcomeConfig={welcomeConfig}
              automodConfig={automodConfig}
              antinukeConfig={antinukeConfig}
              members={members}
              onExecuteCommand={handleExecuteCommand}
            />
          )}

          {activeTab === 'welcome' && (
            <WelcomeView
              config={welcomeConfig}
              onUpdate={setWelcomeConfig}
              onDispatchTest={() => {
                pushAuditLog(
                  'Welcome',
                  'Test Welcome Dispatched (/welcome test)',
                  'Console Moderator',
                  welcomeConfig.channel,
                  `Posted welcome embed with accent ${welcomeConfig.color}.`,
                  'nominal'
                );
                handleExecuteCommand('/welcome preview', members[0].id);
                setActiveTab('simulator');
              }}
            />
          )}

          {activeTab === 'moderation' && (
            <ModerationView
              members={members}
              slowmodeSeconds={slowmodeSeconds}
              isChannelLocked={isChannelLocked}
              modlogChannel={modlogChannel}
              onWarnMember={handleWarnMember}
              onClearWarnings={handleClearWarnings}
              onTimeoutMember={handleTimeoutMember}
              onUntimeoutMember={handleUntimeoutMember}
              onKickMember={handleKickMember}
              onBanMember={handleBanMember}
              onUnbanMember={handleUnbanMember}
              onVoiceAction={handleVoiceAction}
              onUpdateChannelControls={(sm, locked, ml) => {
                setSlowmodeSeconds(sm);
                setIsChannelLocked(locked);
                setModlogChannel(ml);
                pushAuditLog(
                  'Moderation',
                  'Channel Controls Updated',
                  'Console Moderator',
                  '#general-chat',
                  `Slowmode: ${sm}s · Locked: ${locked} · Modlog: ${ml}`,
                  locked ? 'warning' : 'nominal'
                );
              }}
            />
          )}

          {activeTab === 'automod' && (
            <AutomodView
              config={automodConfig}
              onUpdate={setAutomodConfig}
              onRecordAutomodTrip={(mod, reason, sample) => {
                pushAuditLog(
                  'Automod',
                  `Sandbox Trip (${mod})`,
                  'Test User',
                  '#general-chat',
                  `${reason} [Sample: "${sample.slice(0, 40)}"]`,
                  'warning'
                );
              }}
            />
          )}

          {activeTab === 'antinuke' && (
            <AntinukeView
              config={antinukeConfig}
              members={members}
              onUpdate={setAntinukeConfig}
              onToggleMemberWhitelist={(memberId) => {
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId
                      ? { ...m, isWhitelistedAntinuke: !m.isWhitelistedAntinuke }
                      : m
                  )
                );
              }}
              onToggleAntinukeOwner={(memberId) => {
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId ? { ...m, isAntinukeOwner: !m.isAntinukeOwner } : m
                  )
                );
              }}
              onSimulateAttack={(summary, severity) => {
                pushAuditLog(
                  'Antinuke',
                  'Security Shield Event',
                  'Audit Monitor',
                  antinukeConfig.logChannel,
                  summary,
                  severity
                );
              }}
            />
          )}

          {activeTab === 'noprefix' && (
            <NoPrefixView
              members={members}
              onGrantNoPrefix={(memberId, scope, durationLabel) => {
                const target = members.find((m) => m.id === memberId);
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId
                      ? { ...m, noPrefixScope: scope, noPrefixExpires: durationLabel }
                      : m
                  )
                );
                if (target) {
                  pushAuditLog(
                    'NoPrefix',
                    'Granted No-Prefix (/addnp)',
                    'Chirag (Lead Developer)',
                    target.displayName,
                    `Scope: ${scope.toUpperCase()} · ${durationLabel}`,
                    'nominal'
                  );
                }
              }}
              onRevokeNoPrefix={(memberId) => {
                const target = members.find((m) => m.id === memberId);
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId
                      ? { ...m, noPrefixScope: 'none', noPrefixExpires: 'None' }
                      : m
                  )
                );
                if (target) {
                  pushAuditLog(
                    'NoPrefix',
                    'Revoked No-Prefix (/remnp)',
                    'Chirag (Lead Developer)',
                    target.displayName,
                    'Removed from all No-Prefix scopes.',
                    'warning'
                  );
                }
              }}
              onTogglePremium={(memberId, durationLabel) => {
                const target = members.find((m) => m.id === memberId);
                setMembers((prev) =>
                  prev.map((m) =>
                    m.id === memberId
                      ? {
                          ...m,
                          isPremium: !m.isPremium,
                          premiumExpires: !m.isPremium ? `Expires in ${durationLabel}` : 'None',
                        }
                      : m
                  )
                );
                if (target) {
                  pushAuditLog(
                    'NoPrefix',
                    'Updated Premium Tier (/premium)',
                    'Chirag (Lead Developer)',
                    target.displayName,
                    `Toggled Premium status (${durationLabel}).`,
                    'nominal'
                  );
                }
              }}
            />
          )}

          {activeTab === 'emojis' && <EmojiCatalogView />}
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-slate-800/80 py-6 px-6 text-xs text-slate-500">
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>NeverMore Moderation &amp; Welcome Discord Bot · Interactive Web Console</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('emojis')}
              className="hover:text-slate-300 transition-colors"
            >
              45 Custom Neon Glass Emojis
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className="hover:text-slate-300 transition-colors"
            >
              Slash &amp; No-Prefix Terminal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
