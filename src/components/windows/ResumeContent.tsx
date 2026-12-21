import { RESUME_DATA, RESUME_PDF_URL } from '../../data/portfolioData';

export function ResumeContent() {
  return (
    <div className="win-resume">
      <header className="win-resume__header">
        <div className="win-resume__header-top">
          <div>
            <h2 className="win-resume__name">{RESUME_DATA.name}</h2>
            <p className="win-resume__role">{RESUME_DATA.role}</p>
          </div>
          <a
            href={RESUME_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="xp-btn xp-btn--link win-resume__pdf-btn"
          >
            📄 Open PDF
          </a>
        </div>
        <p className="win-resume__summary">{RESUME_DATA.summary}</p>
      </header>

      <div className="win-resume__columns">
        <aside className="win-resume__sidebar">
          <section className="win-resume__section">
            <div className="xp-section-bar">🎯 Skills</div>
            {RESUME_DATA.skills.map((group) => (
              <div key={group.category} className="win-resume__group">
                <h3 className="win-resume__subheading">{group.category}</h3>
                <p className="win-resume__skill-copy">
                  {group.items.join(', ')}
                </p>
              </div>
            ))}
          </section>

          <section className="win-resume__section">
            <div className="xp-section-bar">🎓 Education</div>
            <div className="win-resume__stack">
              {RESUME_DATA.education.map((edu) => (
                <div key={edu.degree} className="win-resume__edu-item">
                  <strong className="win-resume__item-title">{edu.degree}</strong>
                  <span className="win-resume__muted">{edu.school}</span>
                  <span className="win-resume__period">{edu.period}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="win-resume__section">
            <div className="xp-section-bar">📜 Certifications</div>
            <ul className="win-resume__bullets">
              {RESUME_DATA.certificates.map((cert) => (
                <li key={cert.label}>
                  {cert.url ? (
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="win-resume__link"
                    >
                      {cert.label}
                    </a>
                  ) : (
                    cert.label
                  )}
                  {cert.issuer && (
                    <span className="win-resume__muted"> — {cert.issuer}</span>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section className="win-resume__section">
            <div className="xp-section-bar">📧 Contact</div>
            <div className="win-resume__contact-list">
              {RESUME_DATA.contact.map((item) => {
                if (!item.href) {
                  return (
                    <span key={item.label} className="win-resume__muted">
                      <span aria-hidden="true">{item.icon}</span>{' '}
                      <span>{item.label}</span>
                    </span>
                  );
                }
                const isExternal = item.href.startsWith('http');
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="win-resume__contact-link"
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </div>
          </section>
        </aside>

        <div className="win-resume__main">
          <section className="win-resume__section">
            <div className="xp-section-bar">💼 Experience</div>
            <div className="win-resume__entries">
              {RESUME_DATA.experience.map((exp) => (
                <article key={`${exp.role}-${exp.period}`} className="win-resume__card">
                  <div className="win-resume__card-head">
                    <h3 className="win-resume__card-title">{exp.role}</h3>
                    <span className="win-resume__period-pill">{exp.period}</span>
                  </div>
                  <ul className="win-resume__bullets">
                    {exp.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
