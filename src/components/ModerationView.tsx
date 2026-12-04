import React, { useState } from 'react';
import {
  MemberProfile,
  evaluateWarningEscalation,
  TIMEOUT_AT,
  KICK_AT,
  BAN_AT,
} from '../utils/botEngine';

interface ModerationViewProps {
  members: MemberProfile[];
  slowmodeSeconds: number;
  isChannelLocked: boolean;
  modlogChannel: string;
  onWarnMember: (memberId: string, reason: string) => void;
  onClearWarnings: (memberId: string) => void;
  onTimeoutMember: (memberId: string, duration: string, reason: string) => void;
  onUntimeoutMember: (memberId: string) => void;
  onKickMember: (memberId: string, reason: string) => void;
  onBanMember: (memberId: string, reason: string) => void;
  onUnbanMember: (memberId: string) => void;
  onVoiceAction: (memberId: string, action: 'vckick' | 'vcremove' | 'vcallow' | 'vcpull') => void;
  onUpdateChannelControls: (slowmode: number, locked: boolean, modlog: string) => void;
}

export const ModerationView: React.FC<ModerationViewProps> = ({
  members,
  slowmodeSeconds,
  isChannelLocked,
  modlogChannel,
  onWarnMember,
  onClearWarnings,
  onTimeoutMember,
  onUntimeoutMember,
  onKickMember,
  onBanMember,
  onUnbanMember,
  onVoiceAction,
  onUpdateChannelControls,
}) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string>('519283719283719283');
  const [reasonInput, setReasonInput] = useState<string>('Rule violation in #general-chat');
  const [timeoutDuration, setTimeoutDuration] = useState<string>('10m');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const selectedMember = members.find((m) => m.id === selectedMemberId) || members[0];
  const isProtectedDev = selectedMember.role === 'Developer' || selectedMember.role === 'Owner';

  const handleWarn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reasonInput.trim()) return;
    if (isProtectedDev) {
      setFeedbackBanner('Hierarchy Block: You cannot target the Bot Developer or Server Owner.');
      return;
    }
    const nextCount = selectedMember.warnings.length + 1;
    const escalation = evaluateWarningEscalation(nextCount);
    onWarnMember(selectedMember.id, reasonInput.trim());
    setFeedbackBanner(
      `Issued Warning #${nextCount} to ${selectedMember.displayName}. Auto-Escalation: ${escalation.action}.`
    );
  };

  return (
    <div className="space-y-8">
      {/* Escalation Policy Matrix & Channel Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">Strict Warning Escalation Engine</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Automatic threshold actions enforced by <code>add_warning()</code> in <code>bot.py</code>
              </p>
            </div>
            <img
              src="/emojis/warning.png"
              alt="Warning Engine"
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Threshold 01</span>
                <span className="font-mono text-xs text-amber-400 tabular-nums">{TIMEOUT_AT} Warnings</span>
              </div>
              <p className="text-sm font-semibold text-slate-100 mt-2">1-Hour Timeout</p>
              <p className="text-xs text-slate-400 mt-1">
                Automatically applies 60m communication mute via Discord Timeout API.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Threshold 02</span>
                <span className="font-mono text-xs text-orange-400 tabular-nums">{KICK_AT} Warnings</span>
              </div>
              <p className="text-sm font-semibold text-slate-100 mt-2">Automatic Kick</p>
              <p className="text-xs text-slate-400 mt-1">
                DMs member with escalation reason and removes them from the server.
              </p>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Threshold 03</span>
                <span className="font-mono text-xs text-rose-400 tabular-nums">{BAN_AT} Warnings</span>
              </div>
              <p className="text-sm font-semibold text-slate-100 mt-2">Permanent Ban</p>
              <p className="text-xs text-slate-400 mt-1">
                Executes permanent guild ban and logs incident to <code>{modlogChannel}</code>.
              </p>
            </div>
          </div>
        </div>

        {/* Channel & Modlog Controls */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Channel &amp; Mod-Log Controls</h3>
              <p className="text-xs text-slate-400">
                <code>/lock</code> · <code>/unlock</code> · <code>/slowmode</code> · <code>/modlog</code>
              </p>
            </div>
            <img
              src={isChannelLocked ? '/emojis/lock.png' : '/emojis/unlock.png'}
              alt="Lock Status"
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="slowmode-select" className="block text-xs text-slate-300 mb-1">
                Slowmode Delay (0–21600s)
              </label>
              <select
                id="slowmode-select"
                value={slowmodeSeconds}
                onChange={(e) =>
                  onUpdateChannelControls(Number(e.target.value), isChannelLocked, modlogChannel)
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono tabular-nums text-slate-100"
              >
                <option value={0}>0s (Disabled)</option>
                <option value={5}>5s</option>
                <option value={15}>15s</option>
                <option value={60}>60s (1m)</option>
                <option value={300}>300s (5m)</option>
              </select>
            </div>

            <div>
              <label htmlFor="modlog-select" className="block text-xs text-slate-300 mb-1">
                Mod-Log Destination
              </label>
              <select
                id="modlog-select"
                value={modlogChannel}
                onChange={(e) =>
                  onUpdateChannelControls(slowmodeSeconds, isChannelLocked, e.target.value)
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-100"
              >
                <option value="#mod-audit-log">#mod-audit-log</option>
                <option value="#security-incidents">#security-incidents</option>
                <option value="#staff-alerts">#staff-alerts</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              Current Channel State:{' '}
              <strong className={isChannelLocked ? 'text-rose-400' : 'text-emerald-400'}>
                {isChannelLocked ? 'Locked (@everyone send_messages=False)' : 'Unlocked (Normal)'}
              </strong>
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateChannelControls(slowmodeSeconds, !isChannelLocked, modlogChannel)
              }
              className="px-3.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              {isChannelLocked ? 'Unlock Channel' : 'Lock Channel'}
            </button>
          </div>
        </div>
      </div>

      {/* Member Directory & Interactive Action Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Member Roster Table */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Guild Member Roster &amp; Warning Ledger</h3>
              <p className="text-xs text-slate-400">
                Select any member row to inspect warnings, execute moderation, or manage voice channels.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {members.length} tracked members
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-medium text-slate-400 bg-slate-950/50">
                  <th className="py-3 px-4">Member</th>
                  <th className="py-3 px-4">Role Hierarchy</th>
                  <th className="py-3 px-4">Voice Channel</th>
                  <th className="py-3 px-4 text-right">Warnings</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-sm">
                {members.map((member) => {
                  const isSelected = member.id === selectedMember.id;
                  return (
                    <tr
                      key={member.id}
                      onClick={() => {
                        setSelectedMemberId(member.id);
                        setFeedbackBanner(null);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-rose-950/25' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-100">{member.displayName}</div>
                        <div className="text-xs font-mono text-slate-400">@{member.username}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">
                        {member.role} · <span className="font-mono tabular-nums text-slate-400">Rank {member.roleRank}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-300">
                        {member.voiceChannel ? (
                          <span className="text-emerald-400">{member.voiceChannel}</span>
                        ) : (
                          <span className="text-slate-500">Disconnected</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                        <span
                          className={
                            member.warnings.length >= 5
                              ? 'text-rose-400 font-semibold'
                              : member.warnings.length >= 3
                              ? 'text-amber-400 font-semibold'
                              : 'text-slate-300'
                          }
                        >
                          {member.warnings.length} / {BAN_AT}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-medium">
                        <span
                          className={
                            member.status === 'Banned'
                              ? 'text-rose-400'
                              : member.status === 'Kicked'
                              ? 'text-orange-400'
                              : member.status === 'Timed Out'
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }
                        >
                          {member.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Panel for Selected Member */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <span className="text-xs text-slate-400">Selected Target</span>
              <h3 className="text-lg font-semibold text-slate-100">{selectedMember.displayName}</h3>
              <p className="text-xs font-mono text-slate-400">
                ID: {selectedMember.id} · Role: {selectedMember.role} · Status: {selectedMember.status}
              </p>
            </div>
            <img
              src="/emojis/ban.png"
              alt="Moderation Actions"
              referrerPolicy="no-referrer"
              className="w-8 h-8 object-contain"
            />
          </div>

          {feedbackBanner && (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200">
              {feedbackBanner}
            </div>
          )}

          {/* Warn & Escalation Form */}
          <form onSubmit={handleWarn} className="space-y-3">
            <div>
              <label htmlFor="mod-reason" className="block text-xs font-medium text-slate-300 mb-1">
                Moderation Reason (<code>/warn</code>, <code>/timeout</code>, <code>/kick</code>, <code>/ban</code>)
              </label>
              <input
                id="mod-reason"
                type="text"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
                placeholder="Enter moderation reason..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Warn Member (+1)
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearWarnings(selectedMember.id);
                  setFeedbackBanner(`Cleared all warnings for ${selectedMember.displayName}.`);
                }}
                className="px-3.5 py-2 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                Clear Warnings ({selectedMember.warnings.length})
              </button>
            </div>
          </form>

          {/* Direct Timeout / Kick / Ban Controls */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Direct Sanctions</span>
              <div className="flex items-center gap-2">
                <label htmlFor="timeout-dur" className="text-xs text-slate-400">
                  Duration:
                </label>
                <select
                  id="timeout-dur"
                  value={timeoutDuration}
                  onChange={(e) => setTimeoutDuration(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-slate-200"
                >
                  <option value="30s">30s</option>
                  <option value="10m">10m</option>
                  <option value="2h">2h</option>
                  <option value="1d">1d</option>
                  <option value="7d">7d</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isProtectedDev) {
                    setFeedbackBanner('Hierarchy Block: Cannot timeout Developer/Owner.');
                    return;
                  }
                  onTimeoutMember(selectedMember.id, timeoutDuration, reasonInput);
                  setFeedbackBanner(`Timed out ${selectedMember.displayName} for ${timeoutDuration}.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                Timeout ({timeoutDuration})
              </button>
              <button
                type="button"
                onClick={() => {
                  onUntimeoutMember(selectedMember.id);
                  setFeedbackBanner(`Removed timeout for ${selectedMember.displayName}.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                Untimeout
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isProtectedDev) {
                    setFeedbackBanner('Hierarchy Block: Cannot kick Developer/Owner.');
                    return;
                  }
                  onKickMember(selectedMember.id, reasonInput);
                  setFeedbackBanner(`Kicked ${selectedMember.displayName} from server.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-orange-950/70 hover:bg-orange-900/70 text-orange-300 border border-orange-800/60 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Kick
              </button>
              {selectedMember.status !== 'Banned' ? (
                <button
                  type="button"
                  onClick={() => {
                    if (isProtectedDev) {
                      setFeedbackBanner('Hierarchy Block: Cannot ban Developer/Owner.');
                      return;
                    }
                    onBanMember(selectedMember.id, reasonInput);
                    setFeedbackBanner(`Banned ${selectedMember.displayName}.`);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Ban Member
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onUnbanMember(selectedMember.id);
                    setFeedbackBanner(`Unbanned ${selectedMember.displayName} (ID: ${selectedMember.id}).`);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Unban ID
                </button>
              )}
            </div>
          </div>

          {/* Voice Channel Moderation Controls */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">
                Voice Channel Controls (<code>/vckick</code>, <code>/vcremove</code>, <code>/vcallow</code>, <code>/vcpull</code>)
              </span>
              <span className="text-xs font-mono text-slate-400">
                {selectedMember.voiceChannel || 'Not in VC'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onVoiceAction(selectedMember.id, 'vckick');
                  setFeedbackBanner(`Executed /vckick on ${selectedMember.displayName}.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                VC Kick
              </button>
              <button
                type="button"
                onClick={() => {
                  onVoiceAction(selectedMember.id, 'vcremove');
                  setFeedbackBanner(`Executed /vcremove: disconnected & blocked ${selectedMember.displayName} from rejoining.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-rose-300 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                VC Remove &amp; Block
              </button>
              <button
                type="button"
                onClick={() => {
                  onVoiceAction(selectedMember.id, 'vcallow');
                  setFeedbackBanner(`Executed /vcallow: restored voice connect permission for ${selectedMember.displayName}.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                VC Allow
              </button>
              <button
                type="button"
                onClick={() => {
                  onVoiceAction(selectedMember.id, 'vcpull');
                  setFeedbackBanner(`Executed /vcpull: moved ${selectedMember.displayName} to Staff Lounge.`);
                }}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                VC Pull to Staff Lounge
              </button>
            </div>
          </div>

          {/* Warning History List */}
          <div className="pt-4 border-t border-slate-800">
            <h4 className="text-xs font-medium text-slate-300 mb-2">
              Recorded Warnings ({selectedMember.warnings.length})
            </h4>
            {selectedMember.warnings.length === 0 ? (
              <p className="text-xs text-slate-500">No active warnings on record for this member.</p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {selectedMember.warnings.map((w, idx) => (
                  <div
                    key={w.id}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono font-semibold text-amber-400">#{idx + 1}</span>{' '}
                      <span className="text-slate-200">{w.reason}</span>
                      <div className="text-[11px] text-slate-500 mt-0.5">Issued by {w.mod}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
