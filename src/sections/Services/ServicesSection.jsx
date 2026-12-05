import { ArrowUpRight } from 'lucide-react';
import { Reveal, SectionIntro } from '../../components/common/Reveal.jsx';
import { serviceIcons } from '../../components/common/serviceIcons.js';
import { services } from '../../data/services.js';
import { useLanguage } from '../../i18n/LanguageContext.jsx';

export default function ServicesSection() {
  const { t } = useLanguage();

  return (
    <section className="services section-pad" id="services">
      <Reveal>
        <SectionIntro
          kicker={t('What I do')}
          title={
            <>
              {t('A good story can')}
              <br />
              <em>{t('take many forms.')}</em>
            </>
          }
          side={t('01 — SERVICES')}
        >
          {t(
            'Whatever the brief, the approach stays the same: make it thoughtful, make it beautiful, make it matter.',
          )}
        </SectionIntro>
      </Reveal>
      <div className="service-grid">
        {services.map((s, i) => {
          const Icon = serviceIcons[s.icon];
          return (
            <Reveal key={s.title} delay={i * 0.05}>
              <article className="service-card">
                <span className="service-num">{s.num}</span>
                <Icon className="service-icon" size={21} strokeWidth={1.5} />
                <h3>{t(s.title)}</h3>
                <p>{t(s.text)}</p>
                <a href="#contact" aria-label={t(`Ask about ${s.title}`)}>
                  <ArrowUpRight size={17} />
                </a>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
