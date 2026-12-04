export interface WelcomeConfig {
  enabled: boolean;
  channel: string;
  message: string;
  title: string;
  description: string;
  footer: string;
  image: string | null;
  color: string;
  thumbnail: boolean;
}

export interface WarningRecord {
  id: string;
  mod: string;
  reason: string;
  time: number;
}

export interface MemberProfile {
  id: string;
  username: string;
  displayName: string;
  role: 'Owner' | 'Developer' | 'Admin' | 'Moderator' | 'Member' | 'Bot';
  roleRank: number;
  accountAgeDays: number;
  hasAvatar: boolean;
  warnings: WarningRecord[];
  status: 'Active' | 'Timed Out' | 'Kicked' | 'Banned';
  timeoutUntil?: string;
  voiceChannel: string | null;
  voiceBlockedChannels: string[];
  isWhitelistedAntinuke: boolean;
  isAntinukeOwner: boolean;
  isWhitelistedAutomod: ('antispam' | 'antilink' | 'antiword')[];
  noPrefixScope: 'none' | 'server' | 'global';
  noPrefixExpires: string;
  isPremium: boolean;
  premiumExpires: string;
}

export interface AutomodConfig {
  enabled: boolean;
  antispamEnabled: boolean;
  antilinkEnabled: boolean;
  antiwordEnabled: boolean;
  antimentionsEnabled: boolean;
  mentionLimit: number;
  spamMaxMessages: number;
  spamInterval: number;
  badwords: string[];
  punishments: {
    antispam: ('delete' | 'mute' | 'kick' | 'ban')[];
    antilink: ('delete' | 'mute' | 'kick' | 'ban')[];
    antiword: ('delete' | 'mute' | 'kick' | 'ban')[];
  };
}

export interface AntinukeConfig {
  enabled: boolean;
  logChannel: string;
  punishment: 'ban' | 'kick' | 'striproles';
  strictMode: boolean;
  panicLockdown: boolean;
  thresholds: {
    channel_delete: number;
    channel_create: number;
    role_delete: number;
    role_create: number;
    member_ban: number;
    member_kick: number;
    webhook_update: number;
  };
  whitelistedRoles: string[];
  antiraid: {
    enabled: boolean;
    threshold: number;
    action: 'kick' | 'ban';
    lockdown: boolean;
    ageLimitDays: number;
    avatarCheck: boolean;
    deleteInvites: boolean;
    upgradeVerification: boolean;
  };
}

export interface EmojiItem {
  name: string;
  key: string;
  aliases: string[];
  discordId: string;
  fallback: string;
  sheet: string;
  category: 'System' | 'Moderation' | 'Security' | 'Automod' | 'Utility';
  description: string;
  filePath: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  module: 'Moderation' | 'Automod' | 'Antinuke' | 'Antiraid' | 'Welcome' | 'Voice' | 'NoPrefix';
  title: string;
  actor: string;
  target: string;
  action: string;
  severity: 'nominal' | 'warning' | 'alert';
}

export interface SimulatedMessage {
  id: string;
  authorName: string;
  authorRole: string;
  isBot: boolean;
  timestamp: string;
  content: string;
  embed?: {
    title?: string;
    description: string;
    color: string;
    fields?: { name: string; value: string }[];
    footer?: string;
    thumbnail?: boolean;
    image?: string | null;
  };
}

// ── Constants from bot.py & cogs ──────────────────────────────────────────────
export const TIMEOUT_AT = 3; // warnings -> 1-hour timeout
export const KICK_AT = 5;    // warnings -> kick
export const BAN_AT = 7;     // warnings -> ban

const ZERO_WIDTH_REGEX = /[\u200b\u200c\u200d\ufeff\u2060\u200e\u200f\u00ad\u180e\u2000-\u200a]/g;

const HOMOGLYPH_MAP: Record<string, string> = {
  'а': 'a', '@': 'a', '4': 'a', 'ä': 'a', 'à': 'a', 'á': 'a', 'â': 'a', 'ã': 'a', 'å': 'a',
  'в': 'b', '8': 'b',
  'с': 'c', 'ç': 'c', '©': 'c',
  'д': 'd',
  'е': 'e', '3': 'e', 'ë': 'e', 'é': 'e', 'è': 'e', 'ê': 'e', '€': 'e',
  'г': 'g', '6': 'g', '9': 'g',
  'н': 'h', '#': 'h',
  'і': 'i', '!': 'i', 'ï': 'i', 'í': 'i', 'ì': 'i', 'î': 'i', '1': 'i', '|': 'i',
  'к': 'k',
  'м': 'm',
  'п': 'n', 'ñ': 'n',
  'о': 'o', '0': 'o', 'ø': 'o', 'ö': 'o', 'ó': 'o', 'ò': 'o', 'ô': 'o', 'õ': 'o',
  'р': 'p',
  '®': 'r',
  'ѕ': 's', '$': 's', '5': 's',
  'т': 't', '+': 't', '7': 't',
  'υ': 'u', 'ü': 'u', 'ú': 'u', 'ù': 'u', 'û': 'u',
  'ν': 'v',
  'ш': 'w',
  'х': 'x', '%': 'x',
  'у': 'y', '¥': 'y',
  '2': 'z'
};

export function normalizeAutomodText(text: string): string {
  if (!text) return '';
  const stripped = text.replace(ZERO_WIDTH_REGEX, '');
  const normalized = stripped.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  let out = '';
  for (const ch of normalized.toLowerCase()) {
    out += HOMOGLYPH_MAP[ch] ?? ch;
  }
  return out;
}

const ANTILINK_REGEX = /(?:https?:\/\/|ftp:\/\/|www\.)[^\s<>"{}|\\^`]+|discord(?:\.gg|\.com\/invite|\.me|\.io)\/[a-zA-Z0-9_-]+|(?:dsc\.gg|t\.me|telegram\.me|bit\.ly|tinyurl\.com|cutt\.ly|is\.gd|rb\.gy|v\.ht|goo\.gl)\/[a-zA-Z0-9_-]+|\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}(?::\d{1,5})?\b|\b[a-zA-Z0-9_-]+\s*\.\s*(?:com|org|net|xyz|gg|io|info|biz|me|online|site|store|app|link|top)\b/i;

export function detectAutomodLink(text: string): boolean {
  return ANTILINK_REGEX.test(text);
}

export function detectBlockedWords(text: string, badwords: string[]): string | null {
  if (!text || badwords.length === 0) return null;
  const norm = normalizeAutomodText(text);
  const rawLower = text.toLowerCase();
  for (const word of badwords) {
    const cleanWord = word.toLowerCase().trim();
    if (!cleanWord) continue;
    const normWord = normalizeAutomodText(cleanWord);
    if (norm.includes(normWord) || rawLower.includes(cleanWord)) {
      return cleanWord;
    }
  }
  return null;
}

export function evaluateAutomodMessage(
  content: string,
  config: AutomodConfig,
  mentionCount: number,
  isWhitelistedLink = false,
  isWhitelistedWord = false,
  isWhitelistedSpam = false
): { triggered: boolean; module?: 'antilink' | 'antiword' | 'antispam' | 'antimentions'; reason?: string; normalizedText: string } {
  const normalizedText = normalizeAutomodText(content);
  if (!config.enabled) {
    return { triggered: false, normalizedText };
  }

  if (config.antilinkEnabled && !isWhitelistedLink && detectAutomodLink(content)) {
    return {
      triggered: true,
      module: 'antilink',
      reason: 'Invite or unauthorized external links are not allowed.',
      normalizedText,
    };
  }

  if (config.antimentionsEnabled && !isWhitelistedSpam && mentionCount >= config.mentionLimit) {
    return {
      triggered: true,
      module: 'antimentions',
      reason: `Mass mentions (${mentionCount}/${config.mentionLimit}) are not allowed.`,
      normalizedText,
    };
  }

  if (config.antiwordEnabled && !isWhitelistedWord) {
    const matched = detectBlockedWords(content, config.badwords);
    if (matched) {
      return {
        triggered: true,
        module: 'antiword',
        reason: `Blocked term detected ("${matched}") via homoglyph/zero-width normalization.`,
        normalizedText,
      };
    }
  }

  return { triggered: false, normalizedText };
}

export function parseDurationSeconds(text: string): number | null {
  const match = text.trim().match(/^(\d+)\s*([smhdw]|mo|y)$/i);
  if (!match) return null;
  const val = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  const mult: Record<string, number> = {
    s: 1,
    m: 60,
    h: 3600,
    d: 86400,
    w: 604800,
    mo: 2592000,
    y: 31536000,
  };
  const total = val * (mult[unit] || 0);
  if (total <= 0) return null;
  return total;
}

export function evaluateWarningEscalation(warningCount: number): {
  action: 'None' | 'Timeout (1h)' | 'Kick' | 'Ban';
  status: 'Active' | 'Timed Out' | 'Kicked' | 'Banned';
} {
  if (warningCount >= BAN_AT) {
    return { action: 'Ban', status: 'Banned' };
  }
  if (warningCount >= KICK_AT) {
    return { action: 'Kick', status: 'Kicked' };
  }
  if (warningCount >= TIMEOUT_AT) {
    return { action: 'Timeout (1h)', status: 'Timed Out' };
  }
  return { action: 'None', status: 'Active' };
}

export function formatWelcomePlaceholders(
  template: string,
  context: { userMention: string; username: string; server: string; count: number },
  plainUser = false
): string {
  return template
    .replace(/\{user\}/g, plainUser ? context.username : context.userMention)
    .replace(/\{username\}/g, context.username)
    .replace(/\{server\}/g, context.server)
    .replace(/\{count\}/g, String(context.count));
}

export function evaluateAntinukeTrigger(
  actionType: keyof AntinukeConfig['thresholds'],
  actionCountInWindow: number,
  config: AntinukeConfig,
  actor: { isOwnerOrDev: boolean; isWhitelisted: boolean }
): { triggered: boolean; reason: string; punishment: string } {
  if (!config.enabled) {
    return { triggered: false, reason: 'Antinuke protection is disabled.', punishment: 'None' };
  }
  if (actor.isOwnerOrDev) {
    return { triggered: false, reason: 'Actor has absolute Owner/Developer immunity.', punishment: 'None' };
  }
  const threshold = config.thresholds[actionType] ?? 3;
  if (!actor.isWhitelisted && config.strictMode && actionCountInWindow >= 1) {
    return {
      triggered: true,
      reason: `Strict mode active: unwhitelisted actor triggered ${actionType} immediately (1/1).`,
      punishment: config.punishment.toUpperCase(),
    };
  }
  if (actionCountInWindow >= threshold) {
    return {
      triggered: true,
      reason: `Rate limit exceeded: ${actionCountInWindow}/${threshold} ${actionType} actions within 10s window.`,
      punishment: config.punishment.toUpperCase(),
    };
  }
  return {
    triggered: false,
    reason: `Within safe threshold (${actionCountInWindow}/${threshold} in 10s).`,
    punishment: 'None',
  };
}
