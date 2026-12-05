import { ArrowUpRight } from 'lucide-react';
import { Reveal, SectionIntro } from '../../components/common/Reveal.jsx';
import { socialLinks } from '../../config/socialLinks.js';
import { socialPlatforms } from '../../data/socialPlatforms.js';
import { Localized, useLanguage } from '../../i18n/LanguageContext.jsx';

export default function SocialFollow() {
  const { t, language } = useLanguage();

  return (
    <Localized>
      <section className="social-follow section-pad" id="social">
        <Reveal>
          <SectionIntro
            kicker="Stay connected"
            title={
              language === 'am' ? (
                t('Connect with SHILO Production')
              ) : (
                <>
                  CONNECT WITH <em>SHILO Production</em>
                </>
              )
            }
            side="SOCIAL"
          >
            {t(
              'Follow my creative work on the official SHILO Production social profiles.',
            )}
          </SectionIntro>
        </Reveal>
        <div className="social-cards">
          {socialPlatforms.map(
            ({ key, title, username, Icon, actionLabel }) => {
              const url = socialLinks[key];
              const action =
                actionLabel ||
                (key === 'whatsapp'
                  ? 'Message on WhatsApp'
                  : key === 'telegram'
                    ? 'Open Telegram'
                    : `Follow on ${title}`);
              const accessibleName =
                key === 'facebook'
                  ? 'Open Facebook link'
                  : `${key === 'whatsapp' ? 'Message' : 'Open'} SHILO Production on ${title}`;

              return (
                <Reveal key={key}>
                  <article className="social-card">
                    <a
                      className="social-icon-link"
                      data-platform={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(accessibleName)}
                    >
                      <Icon
                        className={`social-brand-icon social-brand-icon--${key}`}
                        size={24}
                        strokeWidth={1.5}
                      />
                    </a>
                    <span className="eyebrow">SHILO PRODUCTION</span>
                    <h3>{title}</h3>
                    <p>{username}</p>
                    <a
                      className="button button-outline"
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t(action)} <ArrowUpRight size={15} />
                    </a>
                  </article>
                </Reveal>
              );
            },
          )}
        </div>
      </section>
    </Localized>
  );
}
