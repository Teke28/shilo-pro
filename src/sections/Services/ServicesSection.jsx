import { ArrowUpRight } from 'lucide-react';
import { Reveal, SectionIntro } from '../../components/common/Reveal.jsx';
import { serviceIcons } from '../../components/common/serviceIcons.js';
import { services } from '../../data/services.js';

export default function ServicesSection() {
  return (
    <section className="services section-pad" id="services">
      <Reveal>
        <SectionIntro
          kicker="What I do"
          title={
            <>
              A good story can
              <br />
              <em>take many forms.</em>
            </>
          }
          side="01 — SERVICES"
        >
          Whatever the brief, the approach stays the same: make it thoughtful,
          make it beautiful, make it matter.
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
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <a href="#contact" aria-label={`Ask about ${s.title}`}>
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
