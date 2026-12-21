import { useState } from 'react';
import { RESUME_DATA, TOOL_ITEMS } from '../../data/portfolioData';

type ToolsTab =
  | 'all'
  | 'Tools & AI Workflows'
  | 'Product Design'
  | 'UX & Research'
  | 'Product Execution';

const TAB_OPTIONS: Array<{ id: ToolsTab; label: string; icon: string }> = [
  { id: 'all', label: 'All', icon: '🗂️' },
  { id: 'Tools & AI Workflows', label: 'Tools & AI', icon: '🧰' },
  { id: 'Product Design', label: 'Design', icon: '🎨' },
  { id: 'UX & Research', label: 'Research', icon: '🔍' },
  { id: 'Product Execution', label: 'Execution', icon: '⚡' },
];

const CATEGORY_META: Record<string, { icon: string; subtitle: string }> = {
  'Product Design': {
    icon: '🎨',
    subtitle: 'Craft & Interfaces',
  },
  'UX & Research': {
    icon: '🔍',
    subtitle: 'Flows & Validation',
  },
  'Product Execution': {
    icon: '⚡',
    subtitle: 'Systems & Delivery',
  },
};

const SKILL_ICON_MAP: Record<string, string> = {
  'Product Design': '🧩',
  'UI/UX Design': '🖥️',
  'Interaction Design': '👆',
  'Visual Design': '✨',
  'User-Centered Design': '🧑',
  'Responsive Web Design': '📐',
  'Mobile App Design': '📱',
  Wireframing: '✏️',
  'High-Fidelity UI': '💎',
  Prototyping: '🎞️',
  'UX Research': '🔬',
  'User Interviews': '🎙️',
  'Usability Testing': '🧪',
  'User Journey Mapping': '🗺️',
  'User Flows': '🔀',
  'Information Architecture': '🏛️',
  'Workflow Design': '⚙️',
  'Problem Framing': '🎯',
  'Usability Audits': '📋',
  'Accessibility Fundamentals': '♿',
  'Design Systems': '🧱',
  'Component Libraries': '🗂️',
  'Product Discovery': '🧭',
  'Data-Informed Design': '📊',
  'Design Documentation': '📝',
  'Developer Handoff': '🤝',
  'Design QA': '✅',
  'Cross-Functional Collaboration': '🔗',
  'Iterative Design': '🔄',
  'Stakeholder Collaboration': '💬',
};

export function MyToolsContent() {
  const [activeTab, setActiveTab] = useState<ToolsTab>('all');

  const skillCategories = RESUME_DATA.skills.filter(
    (group) => group.category !== 'Tools & AI Workflows'
  );

  const showTools =
    activeTab === 'all' || activeTab === 'Tools & AI Workflows';
  const visibleDisciplines =
    activeTab === 'all'
      ? skillCategories
      : skillCategories.filter((group) => group.category === activeTab);

  return (
    <div className="win-tools">
      <div className="win-tools__tabs" role="tablist" aria-label="Skill areas">
        {TAB_OPTIONS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`win-tools__tab ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span aria-hidden="true">{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="win-tools__content">
        {showTools && (
          <section className="win-tools__panel">
            <div className="win-tools__panel-head">
              <span className="win-tools__panel-title">
                <span aria-hidden="true">🧰</span> Tools &amp; AI Workflows
              </span>
              <span className="win-tools__count-pill">
                {TOOL_ITEMS.length} tools
              </span>
            </div>

            <div className="win-tools__grid">
              {TOOL_ITEMS.map((tool) => (
                <div
                  key={tool.name}
                  className="win-tools__item"
                  title={tool.tooltip ?? tool.name}
                >
                  <div className="win-tools__icon-box">
                    <div className="win-tools__icon-tile">
                      <img
                        src={tool.image}
                        alt={tool.tooltip ?? tool.name}
                        className={
                          tool.cropped
                            ? 'win-tools__img win-tools__img--cropped'
                            : 'win-tools__img'
                        }
                        draggable={false}
                      />
                    </div>
                  </div>
                  <span className="win-tools__label">{tool.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {visibleDisciplines.map((group) => {
          const meta = CATEGORY_META[group.category] ?? {
            icon: '📁',
            subtitle: '',
          };
          return (
            <section key={group.category} className="win-tools__panel">
              <div className="win-tools__panel-head">
                <span className="win-tools__panel-title">
                  <span aria-hidden="true">{meta.icon}</span> {group.category}
                </span>
                <span className="win-tools__count-pill">{meta.subtitle}</span>
              </div>

              <div className="win-tools__skill-grid">
                {group.items.map((skill) => (
                  <div key={skill} className="win-tools__skill-tile">
                    <span className="win-tools__skill-badge" aria-hidden="true">
                      {SKILL_ICON_MAP[skill] ?? '•'}
                    </span>
                    <span className="win-tools__skill-name">{skill}</span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
