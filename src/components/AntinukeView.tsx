import React, { useState } from 'react';
import {
  AntinukeConfig,
  MemberProfile,
  evaluateAntinukeTrigger,
} from '../utils/botEngine';

interface AntinukeViewProps {
  config: AntinukeConfig;
  members: MemberProfile[];
  onUpdate: (newConfig: AntinukeConfig) => void;
  onToggleMemberWhitelist: (memberId: string) => void;
  onToggleAntinukeOwner: (memberId: string) => void;
  onSimulateAttack: (summary: string, severity: 'warning' | 'alert') => void;
}

export const AntinukeView: React.FC<AntinukeViewProps> = ({
  config,
  members,
  onUpdate,
  onToggleMemberWhitelist,
  onToggleAntinukeOwner,
  onSimulateAttack,
}) => {
  const [simActionType, setSimActionType] = useState<keyof AntinukeConfig['thresholds']>('channel_delete');
  const [simActionCount, setSimActionCount] = useState<number>(3);
  const [simActorWhitelist, setSimActorWhitelist] = useState<boolean>(false);
  const [lastSimResult, setLastSimResult] = useState<string | null>(null);

  const triggerPreview = evaluateAntinukeTrigger(simActionType, simActionCount, config, {
    isOwnerOrDev: false,
    isWhitelisted: simActorWhitelist,
  });

  const handleRunSimulation = () => {
    const desc = `${triggerPreview.reason} -> Punishment: ${triggerPreview.punishment}`;
    setLastSimResult(desc);
    onSimulateAttack(
      `Simulated ${simActionType} (${simActionCount}x in 10s): ${desc}`,
      triggerPreview.triggered ? 'alert' : 'warning'
    );
  };

  return (
    <div className="space-y-8">
      {/* Top Security Bar: Panic Mode & Core Toggles */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src="/emojis/antinuke.png"
            alt="Antinuke Crest"
            referrerPolicy="no-referrer"
            className="w-10 h-10 object-contain"
          />
          <div>
            <h2 className="text-xl font-semibold text-slate-100">
              Antinuke &amp; Antiraid Security Fortress
            </h2>
            <p className="text-sm text-slate-400">
              Zero-delay audit-log actor detection, automatic channel/role recovery, dangerous permission rollback, and mass-join raid shield (<code>cogs/antinuke.py</code>).
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onUpdate({ ...config, enabled: !config.enabled })}
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              config.enabled
                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {config.enabled ? 'Antinuke: Active' : 'Antinuke: Disabled'}
          </button>

          <button
            type="button"
            onClick={() => onUpdate({ ...config, strictMode: !config.strictMode })}
            className={`px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              config.strictMode
                ? 'bg-amber-950/60 border-amber-700/60 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-400'
            }`}
          >
            {config.strictMode ? 'Strict Mode: ON (1 Action = Strike)' : 'Strict Mode: OFF'}
          </button>

          <button
            type="button"
            onClick={() => {
              const nextPanic = !config.panicLockdown;
              onUpdate({ ...config, panicLockdown: nextPanic });
              onSimulateAttack(
                nextPanic
                  ? 'EMERGENCY PANIC LOCKDOWN ACTIVATED (/antinuke panic): All channels locked & dangerous role permissions frozen.'
                  : 'Emergency Panic Lockdown lifted (/antinuke recover): Permissions restored.',
                nextPanic ? 'alert' : 'warning'
              );
            }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              config.panicLockdown
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            {config.panicLockdown ? 'Recover Server (/antinuke recover)' : 'Emergency Panic (/antinuke panic)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Antinuke Thresholds & Whitelist */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Sliding-Window Detection Thresholds (10s Window)
                </h3>
                <p className="text-xs text-slate-400">
                  When Strict Mode is enabled, unwhitelisted actors trigger punishment on their very first action.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="an-punishment" className="text-xs text-slate-400">
                  Default Punishment:
                </label>
                <select
                  id="an-punishment"
                  value={config.punishment}
                  onChange={(e) =>
                    onUpdate({ ...config, punishment: e.target.value as AntinukeConfig['punishment'] })
                  }
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                >
                  <option value="ban">Ban Perpetrator</option>
                  <option value="kick">Kick Perpetrator</option>
                  <option value="striproles">Strip Dangerous Roles</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(config.thresholds) as Array<keyof AntinukeConfig['thresholds']>).map(
                (key) => (
                  <div
                    key={key}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono text-slate-200">{key}</div>
                      <div className="text-[11px] text-slate-500">Auto-revert &amp; punish</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        aria-label={`Threshold for ${key}`}
                        min={1}
                        max={20}
                        value={config.thresholds[key]}
                        onChange={(e) =>
                          onUpdate({
                            ...config,
                            thresholds: {
                              ...config.thresholds,
                              [key]: Math.max(1, Math.min(20, Number(e.target.value) || 3)),
                            },
                          })
                        }
                        className="w-16 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs font-mono tabular-nums text-right text-slate-100"
                      />
                      <span className="text-xs text-slate-500">/ 10s</span>
                    </div>
                  </div>
                )
              )}
            </div>

            {/* Antinuke Owners & Whitelisted Users */}
            <div className="pt-4 border-t border-slate-800">
              <h4 className="text-sm font-semibold text-slate-100 mb-3">
                Antinuke Owners &amp; Member Whitelist (<code>/antinuke owner</code> &amp; <code>whitelist</code>)
              </h4>
              <div className="space-y-2">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-medium text-slate-100">{m.displayName}</span>{' '}
                      <span className="text-slate-400 font-mono">(@{m.username})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleAntinukeOwner(m.id)}
                        className={`px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
                          m.isAntinukeOwner
                            ? 'bg-amber-950/60 border-amber-700 text-amber-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {m.isAntinukeOwner ? 'Protected Owner' : 'Grant Owner'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleMemberWhitelist(m.id)}
                        className={`px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
                          m.isWhitelistedAntinuke
                            ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {m.isWhitelistedAntinuke ? 'Whitelisted' : 'Unwhitelisted'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Antiraid Configuration & Attack Simulator */}
        <div className="lg:col-span-5 space-y-6">
          {/* Antiraid Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-slate-100">
                  Antiraid Mass-Join Protection (<code>/antiraid</code>)
                </h3>
                <p className="text-xs text-slate-400">
                  Account age gates, default avatar blocks, invite destruction, and lockdown mode.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    ...config,
                    antiraid: { ...config.antiraid, enabled: !config.antiraid.enabled },
                  })
                }
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  config.antiraid.enabled
                    ? 'bg-rose-600 text-white border-rose-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {config.antiraid.enabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="raid-threshold" className="block text-xs text-slate-300 mb-1">
                  Join Threshold (per 10s)
                </label>
                <input
                  id="raid-threshold"
                  type="number"
                  min={2}
                  max={50}
                  value={config.antiraid.threshold}
                  onChange={(e) =>
                    onUpdate({
                      ...config,
                      antiraid: { ...config.antiraid, threshold: Number(e.target.value) || 10 },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono tabular-nums text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="raid-age" className="block text-xs text-slate-300 mb-1">
                  Min Account Age (Days)
                </label>
                <input
                  id="raid-age"
                  type="number"
                  min={0}
                  max={365}
                  value={config.antiraid.ageLimitDays}
                  onChange={(e) =>
                    onUpdate({
                      ...config,
                      antiraid: { ...config.antiraid, ageLimitDays: Number(e.target.value) || 0 },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono tabular-nums text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    ...config,
                    antiraid: { ...config.antiraid, avatarCheck: !config.antiraid.avatarCheck },
                  })
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-left text-slate-200"
              >
                Avatar Check: <strong>{config.antiraid.avatarCheck ? 'ON' : 'OFF'}</strong>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    ...config,
                    antiraid: { ...config.antiraid, lockdown: !config.antiraid.lockdown },
                  })
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-left text-slate-200"
              >
                Join Lockdown: <strong>{config.antiraid.lockdown ? 'ACTIVE' : 'OFF'}</strong>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    ...config,
                    antiraid: { ...config.antiraid, deleteInvites: !config.antiraid.deleteInvites },
                  })
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-left text-slate-200"
              >
                Destroy Invites: <strong>{config.antiraid.deleteInvites ? 'ON' : 'OFF'}</strong>
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    ...config,
                    antiraid: {
                      ...config.antiraid,
                      action: config.antiraid.action === 'kick' ? 'ban' : 'kick',
                    },
                  })
                }
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-left text-slate-200"
              >
                Raider Action: <strong className="uppercase">{config.antiraid.action}</strong>
              </button>
            </div>
          </div>

          {/* Interactive Nuke & Raid Stress-Test Simulator */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-slate-100">Antinuke Breach Stress-Tester</h3>
                <p className="text-xs text-slate-400">
                  Simulate rapid channel/role deletions or webhook creations to verify response.
                </p>
              </div>
              <img
                src="/emojis/emergency.png"
                alt="Breach Simulator"
                referrerPolicy="no-referrer"
                className="w-7 h-7 object-contain"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sim-action-type" className="block text-xs text-slate-300 mb-1">
                  Simulated Audit Event
                </label>
                <select
                  id="sim-action-type"
                  value={simActionType}
                  onChange={(e) =>
                    setSimActionType(e.target.value as keyof AntinukeConfig['thresholds'])
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono text-slate-100"
                >
                  <option value="channel_delete">channel_delete</option>
                  <option value="channel_create">channel_create</option>
                  <option value="role_delete">role_delete</option>
                  <option value="role_create">role_create</option>
                  <option value="member_ban">member_ban</option>
                  <option value="webhook_update">webhook_update</option>
                </select>
              </div>

              <div>
                <label htmlFor="sim-action-count" className="block text-xs text-slate-300 mb-1">
                  Events in 10s Window
                </label>
                <input
                  id="sim-action-count"
                  type="number"
                  min={1}
                  max={15}
                  value={simActionCount}
                  onChange={(e) => setSimActionCount(Number(e.target.value) || 1)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-300">Simulated Actor Whitelist Status:</span>
              <button
                type="button"
                onClick={() => setSimActorWhitelist(!simActorWhitelist)}
                className="px-3 py-1 text-xs font-medium bg-slate-950 border border-slate-800 rounded-lg text-slate-200"
              >
                {simActorWhitelist ? 'Whitelisted Admin' : 'Unwhitelisted Rogue Mod'}
              </button>
            </div>

            <div
              className={`p-3.5 rounded-lg border text-xs ${
                triggerPreview.triggered
                  ? 'bg-rose-950/35 border-rose-800 text-rose-200'
                  : 'bg-slate-950 border-slate-800 text-slate-300'
              }`}
            >
              <div className="font-semibold">
                {triggerPreview.triggered
                  ? `INTERCEPTED — Auto-Revert & ${triggerPreview.punishment}`
                  : 'MONITORING — Below Trigger Threshold'}
              </div>
              <p className="mt-1 opacity-90">{triggerPreview.reason}</p>
            </div>

            <button
              type="button"
              onClick={handleRunSimulation}
              className="w-full py-2 px-4 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors"
            >
              Execute Simulated Audit Event &amp; Log Response
            </button>

            {lastSimResult && (
              <p className="text-[11px] font-mono text-slate-400">Last Dispatched: {lastSimResult}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
