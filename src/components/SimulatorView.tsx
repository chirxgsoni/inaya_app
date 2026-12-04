import React, { useState } from 'react';
import {
  SimulatedMessage,
  AuditLogEntry,
  WelcomeConfig,
  AutomodConfig,
  AntinukeConfig,
  MemberProfile,
} from '../utils/botEngine';

interface SimulatorViewProps {
  messages: SimulatedMessage[];
  auditLogs: AuditLogEntry[];
  welcomeConfig: WelcomeConfig;
  automodConfig: AutomodConfig;
  antinukeConfig: AntinukeConfig;
  members: MemberProfile[];
  onExecuteCommand: (rawInput: string, callerId: string) => void;
}

const QUICK_COMMANDS = [
  { label: '/help', cmd: '/help' },
  { label: '!antinuke status', cmd: '!antinuke status' },
  { label: '/automod', cmd: '/automod' },
  { label: '/welcome preview', cmd: '/welcome preview' },
  { label: '/warn @Vortex Spamming links', cmd: '/warn @Vortex Spamming links' },
  { label: '/warnings @Vortex', cmd: '/warnings @Vortex' },
  { label: '!listnp', cmd: '!listnp' },
  { label: '/emojis list', cmd: '/emojis list' },
  { label: 'antinuke status (No-Prefix)', cmd: 'antinuke status' },
];

export const SimulatorView: React.FC<SimulatorViewProps> = ({
  messages,
  auditLogs,
  members,
  onExecuteCommand,
}) => {
  const [inputCmd, setInputCmd] = useState('');
  const [callerId, setCallerId] = useState(members[0].id);

  const selectedCaller = members.find((m) => m.id === callerId) || members[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCmd.trim()) return;
    onExecuteCommand(inputCmd.trim(), callerId);
    setInputCmd('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive Discord Command Terminal */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-950/50">
          <div className="flex items-center gap-3">
            <img
              src="/emojis/commands.png"
              alt="Command Simulator"
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain"
            />
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Interactive Slash, Prefix &amp; No-Prefix Terminal
              </h2>
              <p className="text-xs text-slate-400">
                Test <code>/slash</code>, <code>!prefix</code>, or No-Prefix commands against the live bot state.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sim-caller" className="text-xs text-slate-400">
              Caller:
            </label>
            <select
              id="sim-caller"
              value={callerId}
              onChange={(e) => setCallerId(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName} ({m.noPrefixScope !== 'none' ? 'No-Prefix' : 'Standard'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Preset Quick Command Pills */}
        <div className="px-6 py-3 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center gap-1.5">
          {QUICK_COMMANDS.map((item) => (
            <button
              key={item.cmd}
              type="button"
              onClick={() => onExecuteCommand(item.cmd, callerId)}
              className="px-2.5 py-1 text-xs font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Message Feed */}
        <div className="p-6 space-y-4 max-h-[460px] overflow-y-auto bg-[#313338]">
          {messages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={msg.isBot ? '/emojis/antinuke.png' : '/emojis/profiles.png'}
                  alt={msg.authorName}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">{msg.authorName}</span>
                  <span className="text-xs text-slate-400">
                    {msg.authorRole} · <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  </span>
                </div>
                {msg.content && (
                  <p className="text-sm text-slate-200 mt-1 break-words font-mono">{msg.content}</p>
                )}
                {msg.embed && (
                  <div
                    className="mt-2 bg-[#2b2d31] border border-slate-800 rounded-lg p-4 space-y-2"
                    style={{ boxShadow: `inset 4px 0 0 0 ${msg.embed.color || '#e11d48'}` }}
                  >
                    {msg.embed.title && (
                      <div className="text-sm font-semibold text-white">{msg.embed.title}</div>
                    )}
                    <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                      {msg.embed.description}
                    </div>
                    {msg.embed.fields && msg.embed.fields.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                        {msg.embed.fields.map((f, i) => (
                          <div key={i} className="bg-slate-900/60 rounded p-2">
                            <div className="text-[11px] font-semibold text-slate-400">{f.name}</div>
                            <div className="text-xs text-slate-200 mt-0.5 font-mono">{f.value}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.embed.footer && (
                      <div className="pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                        {msg.embed.footer}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Command Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="p-4 bg-slate-950 border-t border-slate-800 flex items-center gap-3"
        >
          <input
            type="text"
            aria-label="Enter Discord command or chat message"
            value={inputCmd}
            onChange={(e) => setInputCmd(e.target.value)}
            placeholder={`Run command as ${selectedCaller.displayName} (e.g. /help, !warn @Vortex spam, antinuke status)...`}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Execute
          </button>
        </form>
      </div>

      {/* Right: Real-Time Audit & Mod-Log Stream */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-semibold text-slate-100">Mod-Log &amp; Security Audit Stream</h3>
            <p className="text-xs text-slate-400">
              Real-time events emitted by Antinuke, Automod, Welcome, and Moderation handlers.
            </p>
          </div>
          <img
            src="/emojis/logging.png"
            alt="Audit Log"
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain"
          />
        </div>

        <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span
                  className={`font-semibold ${
                    log.severity === 'alert'
                      ? 'text-rose-400'
                      : log.severity === 'warning'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {log.module} · {log.title}
                </span>
                <span className="font-mono tabular-nums text-slate-500">{log.timestamp}</span>
              </div>
              <p className="text-xs text-slate-300">{log.action}</p>
              <div className="text-[11px] text-slate-500 font-mono">
                Actor: {log.actor} · Target: {log.target}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
