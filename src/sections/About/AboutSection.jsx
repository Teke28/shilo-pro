import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { InstagramBrandIcon } from '../../components/common/BrandIcons.jsx';
import { Reveal } from '../../components/common/Reveal.jsx';
import { socialLinks } from '../../config/socialLinks.js';
import { creator } from '../../data/config.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';
import { responsivePhoto } from '../../utils/responsivePhoto.js';

export default function AboutSection() {
  const { t } = useLanguage();

  return (
    <section
      className="about section-pad"
      id="about"
      aria-labelledby="about-heading"
    >
      <Reveal className="about-photo-reveal">
        <div className="about-photo-wrap">
          <img
            className="about-photo"
            src={creator.profileImage}
            {...responsivePhoto(
              creator.profileImage,
              852,
              '(max-width: 650px) 76vw, (max-width: 900px) 44vw, 34vw',
            )}
            alt={t('Portrait of the SHILO Production creator')}
            loading="lazy"
            decoding="async"
            width="852"
            height="1280"
          />
          <span className="photo-stamp">
            {t('ALWAYS')}
            <br />
            {t('LOOKING')}
            <br />
            {t('CLOSER')} <i>✳</i>
          </span>
          <span className="photo-label">{t('THE PERSON BEHIND THE LENS')}</span>
          <a
            className="about-instagram"
            data-platform="instagram"
            href={socialLinks.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('Open SHILO Production on Instagram')}
          >
            <InstagramBrandIcon
              className="social-brand-icon social-brand-icon--instagram"
              size={17}
            />
            <span>@mame1431m</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </Reveal>
      <div className="about-copy">
        <Reveal className="about-reveal" delay={0.05}>
          <span className="eyebrow">{t('01 — ABOUT ME')}</span>
          <h2 id="about-heading">{t('A LITTLE ABOUT ME')}</h2>
        </Reveal>
        <Reveal className="about-reveal" delay={0.12}>
          <p className="about-motto">
            <strong>{t('Curiosity first.')}</strong> {t('Camera second.')}
          </p>
          <p className="lead">
            {t(
              'I believe the best images do more than show you something; they help you feel it.',
            )}
          </p>
        </Reveal>
        <Reveal className="about-reveal" delay={0.19}>
          <p className="body-copy">
            {t(
              'Based in Addis Ababa, Ethiopia, I create photography, films, and social media content. I begin every project by listening to your ideas and understanding your story. Creativity, attention to detail, and respect for the people in front of my camera guide my work. My goal is to create meaningful visuals that capture genuine moments and tell stories with authenticity.',
            )}
          </p>
        </Reveal>
        <Reveal className="about-reveal" delay={0.26}>
          <div className="skill-list">
            {[
              'Photography',
              'Cinematography',
              'Creative direction',
              'Video editing',
              'Social content',
            ].map((service) => (
              <a
                key={service}
                href="#services"
                aria-label={`${t('Services')}: ${t(service)}`}
              >
                {t(service)} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        </Reveal>
        <Reveal className="about-reveal" delay={0.33}>
          <a className="about-cta" href="#contact">
            <span>{t('Let’s make something meaningful')}</span>
            <ArrowRight size={19} aria-hidden="true" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
