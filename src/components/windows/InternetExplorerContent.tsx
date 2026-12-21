import aboutPortrait from '../../assets/about-portrait.png';
import { LINKEDIN_PREVIEW, LINKEDIN_URL } from '../../data/portfolioData';

export function InternetExplorerContent() {
  return (
    <div className="win-ie">
      <div className="win-ie__addressbar">
        <span className="win-ie__address-label">Address:</span>
        <div className="win-ie__address-input">
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="win-ie__address-link"
          >
            {LINKEDIN_URL}
          </a>
        </div>
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="xp-btn win-ie__go-btn"
        >
          Go
        </a>
      </div>

      <div className="win-li">
        <header className="win-li__topbar">
          <div className="win-li__topbar-left">
            <span className="win-li__logo" aria-hidden="true">
              in
            </span>
            <span className="win-li__search-mock" aria-hidden="true">
              🔍 {LINKEDIN_PREVIEW.name}
            </span>
          </div>
          <div className="win-li__nav" aria-hidden="true">
            <span className="win-li__nav-item is-active">Profile</span>
            <span className="win-li__nav-item">Network</span>
            <span className="win-li__nav-item">Jobs</span>
          </div>
        </header>

        <div className="win-li__feed">
          <section className="win-li__card win-li__profile-card">
            <div className="win-li__banner" aria-hidden="true" />
            <div className="win-li__profile-body">
              <div className="win-li__avatar-wrap">
                <img
                  src={aboutPortrait}
                  alt={LINKEDIN_PREVIEW.name}
                  className="win-li__avatar"
                  draggable={false}
                />
              </div>

              <div className="win-li__intro">
                <div className="win-li__name-row">
                  <h2 className="win-li__name">{LINKEDIN_PREVIEW.name}</h2>
                  <span className="win-li__badge">Product Designer</span>
                </div>
                <p className="win-li__headline">{LINKEDIN_PREVIEW.headline}</p>
                <p className="win-li__location">{LINKEDIN_PREVIEW.location}</p>
                <div className="win-li__orgs">
                  <span>🏢 {LINKEDIN_PREVIEW.currentOrg}</span>
                  <span>🎓 {LINKEDIN_PREVIEW.education}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="win-li__card win-li__section">
            <h3 className="win-li__section-title">About</h3>
            <p className="win-li__about-text">{LINKEDIN_PREVIEW.about}</p>
          </section>

          <section className="win-li__card win-li__section">
            <h3 className="win-li__section-title">Experience</h3>
            <div className="win-li__exp-list">
              {LINKEDIN_PREVIEW.experience.map((item) => (
                <div key={`${item.role}-${item.company}-${item.period}`} className="win-li__exp-item">
                  <div className="win-li__exp-icon" aria-hidden="true">
                    💼
                  </div>
                  <div className="win-li__exp-info">
                    <strong className="win-li__exp-role">{item.role}</strong>
                    <span className="win-li__exp-company">{item.company}</span>
                    <span className="win-li__exp-period">{item.period}</span>
                    {item.bullets.length > 0 && (
                      <ul className="win-li__exp-bullets">
                        {item.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="win-li__card win-li__section">
            <h3 className="win-li__section-title">Education</h3>
            <div className="win-li__exp-list">
              {LINKEDIN_PREVIEW.educationItems.map((edu) => (
                <div key={edu.degree} className="win-li__exp-item">
                  <div className="win-li__exp-icon" aria-hidden="true">
                    🎓
                  </div>
                  <div className="win-li__exp-info">
                    <strong className="win-li__exp-role">{edu.school}</strong>
                    <span className="win-li__exp-company">{edu.degree}</span>
                    <span className="win-li__exp-period">{edu.period}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="win-li__card win-li__section">
            <h3 className="win-li__section-title">
              Licenses &amp; Certifications
            </h3>
            <div className="win-li__exp-list">
              {LINKEDIN_PREVIEW.certifications.map((cert) => (
                <div key={cert.label} className="win-li__exp-item">
                  <div className="win-li__exp-icon" aria-hidden="true">
                    📜
                  </div>
                  <div className="win-li__exp-info">
                    {cert.url ? (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="win-li__cert-link"
                      >
                        {cert.label}
                      </a>
                    ) : (
                      <strong className="win-li__exp-role">{cert.label}</strong>
                    )}
                    {cert.issuer && (
                      <span className="win-li__exp-company">{cert.issuer}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="win-li__card win-li__section">
            <h3 className="win-li__section-title">Skills</h3>
            <div className="win-li__skill-groups">
              {LINKEDIN_PREVIEW.skillGroups.map((group) => (
                <div key={group.category} className="win-li__skill-group">
                  <h4 className="win-li__skill-heading">{group.category}</h4>
                  <div className="win-li__skills">
                    {group.items.map((skill) => (
                      <span key={skill} className="win-about__tag">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="win-li__cta-wrap">
          <a
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="win-li__cta"
          >
            <span className="win-li__cta-badge" aria-hidden="true">
              in
            </span>
            <span>View Full LinkedIn Profile</span>
          </a>
        </div>
      </div>
    </div>
  );
}
