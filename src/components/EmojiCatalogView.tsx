import React, { useState } from 'react';
import { EMOJI_CATALOG } from '../utils/seedData';
import { EmojiItem } from '../utils/botEngine';

export const EmojiCatalogView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [inspectedEmoji, setInspectedEmoji] = useState<EmojiItem>(EMOJI_CATALOG[0]);
  const [copiedSyntax, setCopiedSyntax] = useState<string | null>(null);

  const categories = ['All', 'Security', 'Moderation', 'Automod', 'System', 'Utility'];

  const filteredEmojis = EMOJI_CATALOG.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.aliases.some((a) => a.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const handleCopySyntax = (item: EmojiItem) => {
    const syntax = `<:ani_${item.name}:${item.discordId}>`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(syntax).catch(() => {});
    }
    setCopiedSyntax(syntax);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Catalog Grid */}
      <div className="lg:col-span-8 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-100">
                Custom 3D Neon Glass Emoji Catalog ({EMOJI_CATALOG.length} Assets)
              </h2>
              <p className="text-sm text-slate-400 mt-0.5">
                Extracted from <code>1.png</code>–<code>4.png</code> into <code>/emojis/*.png</code> and mapped in <code>emojis.json</code>.
              </p>
            </div>
            <div className="w-full sm:w-64">
              <input
                type="search"
                aria-label="Search custom emojis"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search key, alias, or usage..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-rose-500"
              />
            </div>
          </div>

          {/* Interactive Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg w-fit">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-rose-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Emoji Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
            {filteredEmojis.map((item) => {
              const isSelected = inspectedEmoji.name === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setInspectedEmoji(item)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                    isSelected
                      ? 'bg-rose-950/30 border-rose-500/80'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 p-1.5">
                    <img
                      src={item.filePath}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-mono font-semibold text-slate-100 truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {item.category} · {item.fallback}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: High-Resolution Inspector (/emojis view <name>) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-xs text-slate-400">Emoji Inspector (<code>/emojis view</code>)</span>
              <h3 className="text-lg font-semibold font-mono text-slate-100">
                ani_{inspectedEmoji.name}
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">Sheet {inspectedEmoji.sheet}</span>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-8 flex flex-col items-center justify-center">
            <img
              src={inspectedEmoji.filePath}
              alt={`High resolution ${inspectedEmoji.name}`}
              referrerPolicy="no-referrer"
              className="w-28 h-28 object-contain"
            />
            <p className="text-xs text-slate-400 mt-4 text-center">{inspectedEmoji.description}</p>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
              <span className="text-slate-400">Lookup Key (<code>get_emoji</code>)</span>
              <code className="text-slate-200">&quot;{inspectedEmoji.key}&quot;</code>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
              <span className="text-slate-400">Aliases</span>
              <span className="font-mono text-slate-200">
                {inspectedEmoji.aliases.length > 0 ? inspectedEmoji.aliases.join(', ') : 'None'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
              <span className="text-slate-400">Unicode Fallback</span>
              <span className="text-base">{inspectedEmoji.fallback}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-slate-800/80">
              <span className="text-slate-400">Discord Snowflake ID</span>
              <span className="font-mono tabular-nums text-slate-300">{inspectedEmoji.discordId}</span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3">
            <div className="text-[11px] text-slate-400 mb-1">Discord String Syntax:</div>
            <code className="text-xs text-rose-300 break-all">
              {`<:ani_${inspectedEmoji.name}:${inspectedEmoji.discordId}>`}
            </code>
          </div>

          <button
            type="button"
            onClick={() => handleCopySyntax(inspectedEmoji)}
            className="w-full py-2 px-4 text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors"
          >
            Copy Discord Emoji Tag
          </button>

          {copiedSyntax && (
            <p className="text-xs text-emerald-400 font-mono text-center">
              Copied: {copiedSyntax}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
