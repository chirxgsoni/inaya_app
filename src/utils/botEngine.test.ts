import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeAutomodText,
  detectAutomodLink,
  detectBlockedWords,
  evaluateWarningEscalation,
  formatWelcomePlaceholders,
  parseDurationSeconds,
  evaluateAntinukeTrigger,
  AntinukeConfig,
} from './botEngine';

test('normalizeAutomodText strips zero-width characters and maps homoglyphs', () => {
  const obfuscated = 's\u200bc\u200d4\u200bm\u2060$';
  assert.equal(normalizeAutomodText(obfuscated), 'scams');
  assert.equal(normalizeAutomodText('t0x!c'), 'toxic');
});

test('detectBlockedWords catches obfuscated bad words', () => {
  const badwords = ['scam', 'phishing', 'raid'];
  assert.equal(detectBlockedWords('Check this $c4m out', badwords), 'scam');
  assert.equal(detectBlockedWords('p\u200bh\u200bi\u200bs\u200bh\u200bi\u200bn\u200bg link', badwords), 'phishing');
  assert.equal(detectBlockedWords('Friendly community chat', badwords), null);
});

test('detectAutomodLink detects Discord invites, URLs, and shorteners', () => {
  assert.equal(detectAutomodLink('Join discord.gg/nevermore now'), true);
  assert.equal(detectAutomodLink('Visit https://malicious-example.xyz/drop'), true);
  assert.equal(detectAutomodLink('Hello everyone, how are you today?'), false);
});

test('evaluateWarningEscalation enforces 3->Timeout, 5->Kick, 7->Ban thresholds', () => {
  assert.deepEqual(evaluateWarningEscalation(1), { action: 'None', status: 'Active' });
  assert.deepEqual(evaluateWarningEscalation(3), { action: 'Timeout (1h)', status: 'Timed Out' });
  assert.deepEqual(evaluateWarningEscalation(5), { action: 'Kick', status: 'Kicked' });
  assert.deepEqual(evaluateWarningEscalation(7), { action: 'Ban', status: 'Banned' });
});

test('formatWelcomePlaceholders substitutes user, username, server, and count', () => {
  const ctx = {
    userMention: '@Vortex',
    username: 'Vortex',
    server: 'NeverMore Sanctuary',
    count: 1428,
  };
  assert.equal(
    formatWelcomePlaceholders('Hey {user}, welcome to **{server}**! Member #{count}', ctx),
    'Hey @Vortex, welcome to **NeverMore Sanctuary**! Member #1428'
  );
  assert.equal(
    formatWelcomePlaceholders('Welcome to {server}, {user}', ctx, true),
    'Welcome to NeverMore Sanctuary, Vortex'
  );
});

test('parseDurationSeconds parses s, m, h, d, w tokens accurately', () => {
  assert.equal(parseDurationSeconds('30s'), 30);
  assert.equal(parseDurationSeconds('10m'), 600);
  assert.equal(parseDurationSeconds('2h'), 7200);
  assert.equal(parseDurationSeconds('7d'), 604800);
  assert.equal(parseDurationSeconds('invalid'), null);
});

test('evaluateAntinukeTrigger handles strict mode, whitelist, and rate thresholds', () => {
  const baseConfig: AntinukeConfig = {
    enabled: true,
    logChannel: '#antinuke-alerts',
    punishment: 'ban',
    strictMode: true,
    panicLockdown: false,
    thresholds: {
      channel_delete: 3,
      channel_create: 5,
      role_delete: 3,
      role_create: 5,
      member_ban: 3,
      member_kick: 3,
      webhook_update: 4,
    },
    whitelistedRoles: ['Trusted Admin'],
    antiraid: {
      enabled: true,
      threshold: 10,
      action: 'kick',
      lockdown: false,
      ageLimitDays: 7,
      avatarCheck: true,
      deleteInvites: true,
      upgradeVerification: true,
    },
  };

  // Unwhitelisted in strict mode -> immediate trigger on 1st action
  const strictRes = evaluateAntinukeTrigger('channel_delete', 1, baseConfig, {
    isOwnerOrDev: false,
    isWhitelisted: false,
  });
  assert.equal(strictRes.triggered, true);
  assert.equal(strictRes.punishment, 'BAN');

  // Whitelisted in strict mode -> exempt from single action, triggers at threshold 3
  const wlSafe = evaluateAntinukeTrigger('channel_delete', 2, baseConfig, {
    isOwnerOrDev: false,
    isWhitelisted: true,
  });
  assert.equal(wlSafe.triggered, false);

  const wlExceeded = evaluateAntinukeTrigger('channel_delete', 3, baseConfig, {
    isOwnerOrDev: false,
    isWhitelisted: true,
  });
  assert.equal(wlExceeded.triggered, true);
});
