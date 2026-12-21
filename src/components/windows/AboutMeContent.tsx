import aboutPortrait from '../../assets/about-portrait.png';
import { RESUME_DATA } from '../../data/portfolioData';

export function AboutMeContent() {
  return (
    <div className="win-about">
      <div className="win-about__header">
        <div className="win-about__avatar-frame">
          <div className="win-about__avatar-box">
            <img
              src={aboutPortrait}
              alt={RESUME_DATA.name}
              className="win-about__avatar"
              draggable={false}
            />
          </div>
        </div>
        <div className="win-about__identity">
          <h2 className="win-about__name">{RESUME_DATA.name}</h2>
          <p className="win-about__role">{RESUME_DATA.role} 👨‍💻</p>
          <p className="win-about__location">📍 {RESUME_DATA.location}</p>
        </div>
      </div>

      <hr className="win-about__divider" />

      <div className="win-about__sections">
        <div className="win-about__bio">
          <p>
            Product Designer designing end-to-end web and mobile products—from{' '}
            <strong>UX research</strong>, information architecture, and
            interaction design to high-fidelity prototypes and scalable design
            systems.
          </p>
          <p>
            Experienced in <strong>0-to-1 product execution</strong> (building
            Caregiver &amp; Customer PWAs at Helpee Elder Care), simplifying
            complex workflows, evaluating usability through analytics and
            testing, and partnering with engineering through implementation.
          </p>
        </div>

        <div className="win-about__block">
          <h3 className="win-about__heading">Education:</h3>
          <ul className="win-about__list win-about__list--edu">
            {RESUME_DATA.education.map((edu) => (
              <li key={edu.degree}>
                <div className="win-about__edu-item">
                  <span>{edu.degree}</span>
                  <span>
                    {edu.school} ({edu.period})
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="win-about__block">
          <h3 className="win-about__heading">Certifications:</h3>
          <ul className="win-about__list">
            {RESUME_DATA.certificates.map((cert) => (
              <li key={cert.label}>
                {cert.url ? (
                  <a
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="win-about__cert-link"
                  >
                    {cert.label}
                  </a>
                ) : (
                  <span>{cert.label}</span>
                )}
                {cert.issuer && <span> — {cert.issuer}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
