import React, { useState } from 'react';
import {
  AutomodConfig,
  evaluateAutomodMessage,
} from '../utils/botEngine';

interface AutomodViewProps {
  config: AutomodConfig;
  onUpdate: (newConfig: AutomodConfig) => void;
  onRecordAutomodTrip: (module: string, reason: string, sampleText: string) => void;
}

export const AutomodView: React.FC<AutomodViewProps> = ({
  config,
  onUpdate,
  onRecordAutomodTrip,
}) => {
  const [newWord, setNewWord] = useState('');
  const [wordError, setWordError] = useState<string | null>(null);
  const [testMessage, setTestMessage] = useState('Check out this free drop: $c4m link discord.gg/unauthorized');
  const [testMentions, setTestMentions] = useState(1);

  const evaluation = evaluateAutomodMessage(testMessage, config, testMentions);

  const handleAddWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newWord.toLowerCase().trim();
    if (!cleaned) {
      setWordError('Please enter a non-empty word to block.');
      return;
    }
    if (config.badwords.includes(cleaned)) {
      setWordError(`"${cleaned}" is already in the blocked words list.`);
      return;
    }
    setWordError(null);
    onUpdate({
      ...config,
      badwords: [...config.badwords, cleaned],
    });
    setNewWord('');
  };

  const handleRemoveWord = (wordToRemove: string) => {
    onUpdate({
      ...config,
      badwords: config.badwords.filter((w) => w !== wordToRemove),
    });
  };

  const togglePunishment = (
    module: 'antispam' | 'antilink' | 'antiword',
    ptype: 'delete' | 'mute' | 'kick' | 'ban'
  ) => {
    const current = config.punishments[module];
    const next = current.includes(ptype)
      ? current.filter((item) => item !== ptype)
      : [...current, ptype];
    onUpdate({
      ...config,
      punishments: {
        ...config.punishments,
        [module]: next,
      },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Configuration Column */}
      <div className="lg:col-span-7 space-y-6 bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Automod Protection Pipeline</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Configure Anti-Spam, Anti-Link, Homoglyph-Resistant Anti-Word, and Mass-Mention thresholds (<code>cogs/automod.py</code>).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdate({ ...config, enabled: !config.enabled })}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              config.enabled
                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {config.enabled ? 'Master Switch: Enabled' : 'Master Switch: Disabled'}
          </button>
        </div>

        {/* Module Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">Anti-Spam Engine</div>
              <div className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                {config.spamMaxMessages} msgs / {config.spamInterval}s window
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdate({ ...config, antispamEnabled: !config.antispamEnabled })}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                config.antispamEnabled
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {config.antispamEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">Anti-Link &amp; Invites</div>
              <div className="text-xs text-slate-400 mt-0.5">Blocks external invites &amp; URLs</div>
            </div>
            <button
              type="button"
              onClick={() => onUpdate({ ...config, antilinkEnabled: !config.antilinkEnabled })}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                config.antilinkEnabled
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {config.antilinkEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">Anti-Word Filter</div>
              <div className="text-xs text-slate-400 mt-0.5">Zero-width &amp; homoglyph normalization</div>
            </div>
            <button
              type="button"
              onClick={() => onUpdate({ ...config, antiwordEnabled: !config.antiwordEnabled })}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                config.antiwordEnabled
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {config.antiwordEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">Mass-Mention Guard</div>
              <div className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                Limit: &ge; {config.mentionLimit} mentions
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdate({ ...config, antimentionsEnabled: !config.antimentionsEnabled })}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                config.antimentionsEnabled
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              {config.antimentionsEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>

        {/* Numeric Threshold Sliders / Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800">
          <div>
            <label htmlFor="spam-max" className="block text-xs font-medium text-slate-300 mb-1">
              Spam Max Messages (2–50)
            </label>
            <input
              id="spam-max"
              type="number"
              min={2}
              max={50}
              value={config.spamMaxMessages}
              onChange={(e) =>
                onUpdate({ ...config, spamMaxMessages: Math.max(2, Math.min(50, Number(e.target.value) || 5)) })
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="spam-interval" className="block text-xs font-medium text-slate-300 mb-1">
              Spam Window Seconds (1–60s)
            </label>
            <input
              id="spam-interval"
              type="number"
              min={1}
              max={60}
              value={config.spamInterval}
              onChange={(e) =>
                onUpdate({ ...config, spamInterval: Math.max(1, Math.min(60, Number(e.target.value) || 5)) })
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="mention-limit" className="block text-xs font-medium text-slate-300 mb-1">
              Mass-Mention Limit (1–50)
            </label>
            <input
              id="mention-limit"
              type="number"
              min={1}
              max={50}
              value={config.mentionLimit}
              onChange={(e) =>
                onUpdate({ ...config, mentionLimit: Math.max(1, Math.min(50, Number(e.target.value) || 5)) })
              }
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono tabular-nums text-slate-100"
            />
          </div>
        </div>

        {/* Punishment Matrix */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Module Punishment Matrix (<code>/automod punishment configure</code>)
          </h3>
          {(['antispam', 'antilink', 'antiword'] as const).map((modKey) => (
            <div
              key={modKey}
              className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5"
            >
              <span className="text-xs font-mono font-medium text-slate-200 capitalize">{modKey}</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(['delete', 'mute', 'kick', 'ban'] as const).map((pType) => {
                  const active = config.punishments[modKey].includes(pType);
                  return (
                    <button
                      key={pType}
                      type="button"
                      onClick={() => togglePunishment(modKey, pType)}
                      className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-rose-600/25 border-rose-500 text-rose-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {pType === 'mute' ? 'Timeout (10m)' : pType.charAt(0).toUpperCase() + pType.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Blocked Words Manager */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Blocked Words Dictionary (<code>/antiword add</code> &amp; <code>remove</code>)
          </h3>
          <form onSubmit={handleAddWord} className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Add blocked word"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="Enter word to block (e.g. nitro-scam)..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Block Word
            </button>
          </form>
          {wordError && <p className="text-xs text-rose-400">{wordError}</p>}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {config.badwords.map((word) => (
              <div
                key={word}
                className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-200"
              >
                <span>{word}</span>
                <button
                  type="button"
                  aria-label={`Remove blocked word ${word}`}
                  onClick={() => handleRemoveWord(word)}
                  className="text-slate-500 hover:text-rose-400 font-sans font-bold"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Live Homoglyph & Filter Inspector */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Live Filter &amp; Homoglyph Sandbox</h3>
              <p className="text-xs text-slate-400">
                Test zero-width characters, Cyrillic/leetspeak homoglyphs (<code>$c4m</code>, <code>p!sh!ng</code>), invite links, and mentions.
              </p>
            </div>
            <img
              src="/emojis/automod.png"
              alt="Automod Sandbox"
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain"
            />
          </div>

          <div>
            <label htmlFor="automod-test-input" className="block text-xs font-medium text-slate-300 mb-1.5">
              Simulated Incoming User Message
            </label>
            <textarea
              id="automod-test-input"
              rows={3}
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <label htmlFor="sim-mentions" className="text-xs text-slate-300">
              Simulated User/Role Mentions in Message:
            </label>
            <input
              id="sim-mentions"
              type="number"
              min={0}
              max={30}
              value={testMentions}
              onChange={(e) => setTestMentions(Number(e.target.value) || 0)}
              className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-100"
            />
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-2">
            <div className="text-xs text-slate-400">
              Normalized Output (<code>normalize_text()</code>):
            </div>
            <div className="font-mono text-xs text-slate-200 break-words bg-slate-900 p-2.5 rounded border border-slate-800">
              {evaluation.normalizedText || '(empty)'}
            </div>
          </div>

          {/* Verdict Banner */}
          <div
            className={`rounded-lg p-4 border ${
              evaluation.triggered
                ? 'bg-rose-950/30 border-rose-800/80 text-rose-200'
                : 'bg-emerald-950/30 border-emerald-800/70 text-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">
                {evaluation.triggered
                  ? `BLOCKED BY ${evaluation.module?.toUpperCase()}`
                  : 'PASSED AUTOMOD PIPELINE'}
              </span>
              <span className="text-xs font-mono">
                {evaluation.triggered ? 'Action: Delete + Timeout + Warn' : 'Clean'}
              </span>
            </div>
            <p className="text-xs mt-1.5 opacity-90">
              {evaluation.triggered
                ? evaluation.reason
                : 'No unauthorized links, blocked homoglyph terms, or excess mentions detected.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTestMessage('Hey everyone check out $c4m and f\u200br\u200be\u200be-n!tr0 right now')}
              className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Preset: Homoglyph Obfuscation
            </button>
            <button
              type="button"
              onClick={() => setTestMessage('Join our rival server at discord.gg/raiders123')}
              className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Preset: Foreign Invite Link
            </button>
            {evaluation.triggered && (
              <button
                type="button"
                onClick={() =>
                  onRecordAutomodTrip(
                    evaluation.module || 'automod',
                    evaluation.reason || 'Automod violation',
                    testMessage
                  )
                }
                className="px-3 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Log Incident to Audit Feed
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
