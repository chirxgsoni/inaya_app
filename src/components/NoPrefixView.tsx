import React, { useState } from 'react';
import { MemberProfile, parseDurationSeconds } from '../utils/botEngine';

interface NoPrefixViewProps {
  members: MemberProfile[];
  onGrantNoPrefix: (memberId: string, scope: 'server' | 'global', durationLabel: string) => void;
  onRevokeNoPrefix: (memberId: string) => void;
  onTogglePremium: (memberId: string, durationLabel: string) => void;
}

export const NoPrefixView: React.FC<NoPrefixViewProps> = ({
  members,
  onGrantNoPrefix,
  onRevokeNoPrefix,
  onTogglePremium,
}) => {
  const [selectedUserId, setSelectedUserId] = useState<string>(members[2]?.id || members[0].id);
  const [scope, setScope] = useState<'server' | 'global'>('server');
  const [durationInput, setDurationInput] = useState<string>('7d');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGrant = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = durationInput.trim();
    if (trimmed && trimmed.toLowerCase() !== 'permanent') {
      const parsed = parseDurationSeconds(trimmed);
      if (!parsed) {
        setErrorMsg('Invalid duration format. Use tokens like 30s, 10m, 2h, 7d, 30d, or Permanent.');
        return;
      }
    }
    setErrorMsg(null);
    const label =
      !trimmed || trimmed.toLowerCase() === 'permanent'
        ? 'Permanent'
        : `Expires in ${trimmed}`;
    onGrantNoPrefix(selectedUserId, scope, label);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Grant No-Prefix & Premium Form */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">
              No-Prefix &amp; Premium Registry
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Grant prefixless command execution (<code>/noprefix add</code>, <code>!addnp</code>) and Premium tiers (<code>cogs/noprefix.py</code>).
            </p>
          </div>
          <img
            src="/emojis/noprefix.png"
            alt="No-Prefix Bolt"
            referrerPolicy="no-referrer"
            className="w-8 h-8 object-contain"
          />
        </div>

        <form onSubmit={handleGrant} className="space-y-4">
          <div>
            <label htmlFor="np-target-user" className="block text-xs font-medium text-slate-300 mb-1.5">
              Target Member
            </label>
            <select
              id="np-target-user"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName} (@{m.username})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="np-scope" className="block text-xs font-medium text-slate-300 mb-1.5">
                Privilege Scope
              </label>
              <select
                id="np-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as 'server' | 'global')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100"
              >
                <option value="server">Server Scope</option>
                <option value="global">Global (All Guilds)</option>
              </select>
            </div>

            <div>
              <label htmlFor="np-duration" className="block text-xs font-medium text-slate-300 mb-1.5">
                Duration (<code>10m</code>, <code>7d</code>, <code>Permanent</code>)
              </label>
              <input
                id="np-duration"
                type="text"
                value={durationInput}
                onChange={(e) => setDurationInput(e.target.value)}
                placeholder="7d or Permanent"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono text-slate-100"
              />
            </div>
          </div>

          {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Grant No-Prefix (/addnp)
            </button>
            <button
              type="button"
              onClick={() => onTogglePremium(selectedUserId, durationInput || '30d')}
              className="px-4 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Toggle Premium (/addpremium)
            </button>
          </div>
        </form>

        <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
          <div className="font-semibold text-slate-300">Dynamic Prefix Resolver Rules:</div>
          <p>
            1. Standard users invoke commands via <code>!command</code>, <code>/command</code>, or <code>@NeverMore command</code>.
          </p>
          <p>
            2. Users in <code>no_prefix</code> SQLite table receive <code>&quot;&quot;</code> appended to their prefix list, enabling direct invocation like <code>antinuke status</code> or <code>warn @Vortex spam</code>.
          </p>
        </div>
      </div>

      {/* Right: Active No-Prefix & Premium Table */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Active No-Prefix &amp; Premium Entities (<code>/listnp</code> &amp; <code>/listpremium</code>)
            </h3>
            <p className="text-xs text-slate-400">
              Developer ID <code>1246746069811990611</code> holds permanent global immunity.
            </p>
          </div>
          <img
            src="/emojis/premium.png"
            alt="Premium Icon"
            referrerPolicy="no-referrer"
            className="w-7 h-7 object-contain"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-medium text-slate-400 bg-slate-950/50">
                <th className="py-3 px-4">User / ID</th>
                <th className="py-3 px-4">No-Prefix Scope</th>
                <th className="py-3 px-4">NP Expiration</th>
                <th className="py-3 px-4">Premium Tier</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-100">{m.displayName}</div>
                    <div className="text-xs font-mono text-slate-400 tabular-nums">{m.id}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {m.noPrefixScope === 'global' ? (
                      <span className="text-rose-400 font-semibold">Global</span>
                    ) : m.noPrefixScope === 'server' ? (
                      <span className="text-emerald-400 font-medium">Server</span>
                    ) : (
                      <span className="text-slate-500">None</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-300">
                    {m.noPrefixExpires}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    {m.isPremium ? (
                      <span className="text-amber-300 font-medium">Active ({m.premiumExpires})</span>
                    ) : (
                      <span className="text-slate-500">Standard</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {m.role === 'Developer' ? (
                      <span className="text-xs text-slate-500 font-mono">Immutable</span>
                    ) : m.noPrefixScope !== 'none' ? (
                      <button
                        type="button"
                        onClick={() => onRevokeNoPrefix(m.id)}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-rose-950 text-rose-300 border border-slate-700 rounded transition-colors whitespace-nowrap"
                      >
                        Revoke NP
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onGrantNoPrefix(m.id, 'server', 'Expires in 7d')}
                        className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded transition-colors whitespace-nowrap"
                      >
                        Quick Grant 7d
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
