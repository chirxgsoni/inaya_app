import React, { useState } from 'react';
import { WelcomeConfig, formatWelcomePlaceholders } from '../utils/botEngine';

interface WelcomeViewProps {
  config: WelcomeConfig;
  onUpdate: (newConfig: WelcomeConfig) => void;
  onDispatchTest: () => void;
}

const BANNER_PRESETS = [
  { label: 'Neon Sheet 1', url: '/1.png' },
  { label: 'Neon Sheet 2', url: '/2.png' },
  { label: 'Neon Sheet 3', url: '/3.png' },
  { label: 'Neon Sheet 4', url: '/4.png' },
];

export const WelcomeView: React.FC<WelcomeViewProps> = ({
  config,
  onUpdate,
  onDispatchTest,
}) => {
  const [previewUser, setPreviewUser] = useState('Vortex');
  const [previewCount, setPreviewCount] = useState(1428);
  const [imgError, setImgError] = useState(false);

  const placeholderCtx = {
    userMention: `@${previewUser}`,
    username: previewUser,
    server: 'NeverMore Sanctuary',
    count: previewCount,
  };

  const renderedMessage = formatWelcomePlaceholders(config.message, placeholderCtx, false);
  const renderedTitle = formatWelcomePlaceholders(config.title, placeholderCtx, true);
  const renderedDesc = formatWelcomePlaceholders(config.description, placeholderCtx, false);
  const renderedFooter = formatWelcomePlaceholders(config.footer, placeholderCtx, true);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Editor Column */}
      <div className="lg:col-span-7 space-y-6 bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Welcome System Configuration</h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Customize join announcements, embed fields, hex colors, and placeholders (<code>{'{user}'}</code>, <code>{'{username}'}</code>, <code>{'{server}'}</code>, <code>{'{count}'}</code>).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onUpdate({ ...config, enabled: !config.enabled })}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                config.enabled
                  ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-300 hover:bg-emerald-900/60'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {config.enabled ? 'Status: Enabled' : 'Status: Disabled'}
            </button>
            <button
              type="button"
              onClick={onDispatchTest}
              className="px-4 py-2 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Send Test Welcome
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="welcome-channel" className="block text-xs font-medium text-slate-300 mb-1.5">
              Target Channel (<code>/welcome channel</code>)
            </label>
            <select
              id="welcome-channel"
              value={config.channel}
              onChange={(e) => onUpdate({ ...config, channel: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
            >
              <option value="#welcome-lounge">#welcome-lounge</option>
              <option value="#arrivals-portal">#arrivals-portal</option>
              <option value="#general-chat">#general-chat</option>
              <option value="#lobby">#lobby</option>
            </select>
          </div>

          <div>
            <label htmlFor="welcome-color" className="block text-xs font-medium text-slate-300 mb-1.5">
              Embed Accent Color (<code>/welcome color</code>)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="welcome-color"
                type="text"
                value={config.color}
                onChange={(e) => onUpdate({ ...config, color: e.target.value })}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 focus:outline-none focus:border-rose-500"
                placeholder="#e11d48"
              />
              <input
                type="color"
                aria-label="Pick welcome embed hex color"
                value={/^#[0-9a-fA-F]{6}$/.test(config.color) ? config.color : '#e11d48'}
                onChange={(e) => onUpdate({ ...config, color: e.target.value })}
                className="h-9 w-10 bg-slate-950 border border-slate-800 rounded-lg cursor-pointer p-0.5"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="welcome-msg" className="block text-xs font-medium text-slate-300 mb-1.5">
            Text Above Embed (Max 300 chars)
          </label>
          <input
            id="welcome-msg"
            type="text"
            maxLength={300}
            value={config.message}
            onChange={(e) => onUpdate({ ...config, message: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label htmlFor="welcome-title" className="block text-xs font-medium text-slate-300 mb-1.5">
            Embed Title (Max 256 chars)
          </label>
          <input
            id="welcome-title"
            type="text"
            maxLength={256}
            value={config.title}
            onChange={(e) => onUpdate({ ...config, title: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div>
          <label htmlFor="welcome-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
            Embed Description (Max 2000 chars)
          </label>
          <textarea
            id="welcome-desc"
            rows={3}
            maxLength={2000}
            value={config.description}
            onChange={(e) => onUpdate({ ...config, description: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="welcome-footer" className="block text-xs font-medium text-slate-300 mb-1.5">
              Embed Footer Text
            </label>
            <input
              id="welcome-footer"
              type="text"
              maxLength={256}
              value={config.footer}
              onChange={(e) => onUpdate({ ...config, footer: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex flex-col justify-end">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Member Avatar Thumbnail (<code>/welcome avatar</code>)
            </label>
            <button
              type="button"
              onClick={() => onUpdate({ ...config, thumbnail: !config.thumbnail })}
              className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg px-3 py-2 text-sm text-left text-slate-200 transition-colors"
            >
              Avatar Thumbnail: <span className="font-semibold text-white">{config.thumbnail ? 'Shown' : 'Hidden'}</span>
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium text-slate-300">
              Banner Image (<code>/welcome banner</code> &amp; <code>/welcome clearimage</code>)
            </span>
            {config.image && (
              <button
                type="button"
                onClick={() => onUpdate({ ...config, image: null })}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium whitespace-nowrap"
              >
                Clear Image
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {BANNER_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => {
                  setImgError(false);
                  onUpdate({ ...config, image: preset.url });
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  config.image === preset.url
                    ? 'bg-rose-600/20 border-rose-500 text-rose-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Live Discord Preview Column */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Live Discord Embed Preview</h3>
              <p className="text-xs text-slate-400">
                Channel: <span className="font-mono text-slate-300">{config.channel}</span> ·{' '}
                <span>{config.enabled ? 'Active on Join' : 'Muted'}</span>
              </p>
            </div>
            <img
              src="/emojis/general.png"
              alt="Welcome Preview Icon"
              referrerPolicy="no-referrer"
              className="w-7 h-7 object-contain"
            />
          </div>

          {/* Preview Sandbox Controls */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div>
              <label htmlFor="sim-join-user" className="block text-xs text-slate-400 mb-1">
                Simulated Joining Member
              </label>
              <input
                id="sim-join-user"
                type="text"
                value={previewUser}
                onChange={(e) => setPreviewUser(e.target.value || 'Member')}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
              />
            </div>
            <div>
              <label htmlFor="sim-join-count" className="block text-xs text-slate-400 mb-1">
                Simulated Server Member Count
              </label>
              <input
                id="sim-join-count"
                type="number"
                value={previewCount}
                onChange={(e) => setPreviewCount(Number(e.target.value) || 1)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-200"
              />
            </div>
          </div>

          {/* Discord Message Container */}
          <div className="bg-[#313338] border border-slate-800 rounded-xl p-4 text-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 overflow-hidden border border-slate-700">
                <img
                  src="/emojis/antinuke.png"
                  alt="NeverMore Avatar"
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-white">NeverMore</span>
                  <span className="text-[11px] font-medium text-indigo-300">APP</span>
                  <span className="text-xs text-slate-400 font-mono tabular-nums">Today at 14:22</span>
                </div>

                {/* Content above embed */}
                <p className="text-sm text-slate-200 mt-1 break-words">
                  {renderedMessage}
                </p>

                {/* Embed Box */}
                <div
                  className="mt-2.5 bg-[#2b2d31] rounded-lg p-4 border border-slate-800/80"
                  style={{ boxShadow: `inset 4px 0 0 0 ${config.color || '#e11d48'}` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <h4 className="font-semibold text-sm text-white break-words">{renderedTitle}</h4>
                      <p className="text-xs text-slate-300 leading-relaxed break-words">
                        {renderedDesc}
                      </p>
                    </div>
                    {config.thumbnail && (
                      <div className="w-14 h-14 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                        <img
                          src="/emojis/profiles.png"
                          alt="Member Avatar Thumbnail"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {config.image && !imgError && (
                    <div className="mt-3 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 max-h-44">
                      <img
                        src={config.image}
                        alt="Welcome Banner Preview"
                        referrerPolicy="no-referrer"
                        onError={() => setImgError(true)}
                        className="w-full h-36 object-cover"
                      />
                    </div>
                  )}

                  {renderedFooter && (
                    <div className="mt-3 pt-2 border-t border-slate-700/50 text-[11px] text-slate-400">
                      {renderedFooter}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
