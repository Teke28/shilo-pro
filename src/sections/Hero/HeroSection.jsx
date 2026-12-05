import { ArrowDown, ArrowRight } from 'lucide-react';
import { creator } from '../../data/config.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function HeroSection({ portfolioWorkCount }) {
  const { language, t } = useLanguage();

  return (
    <section className="hero" id="home">
      <div className="hero-image" />
      <div className="hero-shade" />
      <div className="hero-content">
        <div className="hero-overline">
          <span className="pulse" /> SHILO PRODUCTION{' '}
          <span className="hero-place">
            {t('BASED IN ADDIS ABABA, ETHIOPIA')}
          </span>
        </div>
        <h1>
          {language === 'am' ? (
            t('Stories worth feeling.')
          ) : (
            <>
              Stories worth
              <br /> <em>feeling.</em>
            </>
          )}
        </h1>
        <p className="hero-copy">
          {t(creator.tagline)} {t(creator.heroDescription)}
        </p>
        <div className="hero-actions">
          <a href="#work" className="button button-gold">
            {t('Explore my work')} <ArrowRight size={16} />
          </a>
          <a href="#about" className="text-link">
            {t('About me')} <ArrowDown size={15} />
          </a>
        </div>
        <div className="hero-proof" aria-label={t('Portfolio overview')}>
          <span className="hero-proof-count">
            {portfolioWorkCount.toString().padStart(2, '0')}
          </span>
          <span>{t('selected portfolio stories')}</span>
        </div>
        <div className="hero-bottom">
          <span>
            {t('SCROLL TO EXPLORE')} <ArrowDown size={13} />
          </span>
          <span>{t('PHOTO · FILM · DIGITAL')}</span>
        </div>
      </div>
      <div className="hero-caption">
        <span>SHILO PRODUCTION</span> {t('I CAPTURE MOMENTS · I TELL STORIES')}
      </div>
    </section>
  );
}
