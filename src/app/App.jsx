import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Phone,
  Play,
  X,
} from 'lucide-react';
import { Reveal, SectionIntro } from '../components/common/Reveal.jsx';
import {
  FacebookBrandIcon,
  InstagramBrandIcon,
  TelegramBrandIcon,
  TikTokIcon,
  WhatsAppBrandIcon,
} from '../components/common/BrandIcons.jsx';
import SiteFooter from '../components/layout/SiteFooter.jsx';
import SiteHeader from '../components/layout/SiteHeader.jsx';
import { creator } from '../data/config.js';
import { projects } from '../data/projects.js';
import { vlogs } from '../data/vlogs.js';
import { socialLinks } from '../config/socialLinks.js';
import { Localized, useLanguage } from '../i18n/LanguageContext.jsx';
import { responsivePhoto } from '../utils/responsivePhoto.js';
import {
  contactFieldLimits,
  createContactDraftUrl,
  validateContactForm,
} from '../utils/contactForm.js';
import AboutSection from '../sections/About/AboutSection.jsx';
import HeroSection from '../sections/Hero/HeroSection.jsx';
import ServicesSection from '../sections/Services/ServicesSection.jsx';
import SocialFollow from '../sections/SocialFollow/SocialFollow.jsx';

const publishedVlogs = vlogs.filter(({ videoUrl }) => {
  try {
    const link = new URL(videoUrl);
    return (
      link.protocol === 'https:' &&
      (link.hostname === 'vt.tiktok.com' ||
        (link.hostname === 'www.tiktok.com' &&
          /\/@[^/]+\/video\/\d+/.test(link.pathname)))
    );
  } catch {
    return false;
  }
});
const portfolioWorkCount = projects.filter(
  (project) => !project.isSample,
).length;
const contactSocials = [
  {
    platform: 'Facebook',
    url: socialLinks.facebook,
    Icon: FacebookBrandIcon,
  },
  {
    platform: 'Instagram',
    url: socialLinks.instagram,
    Icon: InstagramBrandIcon,
  },
  {
    platform: 'TikTok',
    url: socialLinks.tiktok,
    Icon: TikTokIcon,
  },
  {
    platform: 'Telegram',
    url: socialLinks.telegram,
    Icon: TelegramBrandIcon,
  },
  {
    platform: 'WhatsApp',
    url: socialLinks.whatsapp,
    Icon: WhatsAppBrandIcon,
  },
];

function openDraftInEmailApp(url) {
  window.location.href = url;
}

function App({ openEmailDraft = openDraftInEmailApp } = {}) {
  const reduceMotion = useReducedMotion();
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [draftRequested, setDraftRequested] = useState(false);
  const [draftError, setDraftError] = useState(false);
  const [contactErrors, setContactErrors] = useState({});
  const [tickerPaused, setTickerPaused] = useState(false);
  const modalRef = useRef(null);
  const modalCloseRef = useRef(null);
  const projectTriggerRef = useRef(null);
  const selectedRef = useRef(selected);
  const draftHandedOffRef = useRef(false);
  selectedRef.current = selected;
  const filters = [
    'All',
    'Photography',
    'Videography',
    'Events',
    'Creative Work',
  ];
  const shown = projects.filter(
    (p) => filter === 'All' || p.category === filter,
  );
  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    const background = [
      document.querySelector('.header'),
      document.getElementById('main-content'),
      document.querySelector('.footer'),
    ].filter(Boolean);
    const previousInert = background.map((element) => element.inert);
    document.body.style.overflow = 'hidden';
    background.forEach((element) => {
      element.inert = true;
    });
    modalCloseRef.current?.focus({
      preventScroll: true,
    });
    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element, index) => {
        element.inert = previousInert[index];
      });
      projectTriggerRef.current?.focus({
        preventScroll: true,
      });
    };
  }, [Boolean(selected)]);
  const handleModalKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setSelected(null);
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const current = selectedRef.current;
      if (!current) return;
      const index = projects.findIndex(
        (project) => project.title === current.title,
      );
      const step = event.key === 'ArrowRight' ? 1 : -1;
      setSelected(projects[(index + step + projects.length) % projects.length]);
      return;
    }
    if (event.key === 'Tab' && modalRef.current) {
      const focusable = [
        ...modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ].filter(
        (element) =>
          element.getAttribute('aria-hidden') !== 'true' &&
          window.getComputedStyle(element).visibility !== 'hidden',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === modalRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (draftHandedOffRef.current) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const { errors, values } = validateContactForm(
      Object.fromEntries(data.entries()),
      t,
    );
    setContactErrors(errors);
    setDraftRequested(false);
    setDraftError(false);

    const firstInvalidField = Object.keys(errors)[0];
    if (firstInvalidField) {
      form.elements.namedItem(firstInvalidField)?.focus();
      return;
    }

    try {
      openEmailDraft(
        createContactDraftUrl({
          recipient: creator.email,
          values,
          t,
        }),
      );
      draftHandedOffRef.current = true;
      setDraftRequested(true);
    } catch {
      setDraftError(true);
    }
  };
  const handleContactChange = (e) => {
    const { name } = e.target;
    if (!name) return;
    setContactErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setDraftRequested(false);
    setDraftError(false);
    draftHandedOffRef.current = false;
  };
  return (
    <Localized>
      <>
        <a className="skip-link" href="#main-content">
          {t('Skip to content')}
        </a>
        <SiteHeader />
        <main id="main-content">
          <HeroSection portfolioWorkCount={portfolioWorkCount} />
          <div
            className={`ticker${tickerPaused ? ' ticker-paused' : ''}`}
            aria-label={t('Photography, film, and stories')}
          >
            <div className="ticker-track" aria-hidden="true">
              {Array.from(
                {
                  length: 2,
                },
                (_, i) => (
                  <span key={i}>
                    PHOTOGRAPHY <b>✳</b> FILMMAKING <b>✳</b> VISUAL STORIES{' '}
                    <b>✳</b> GOOD PEOPLE, GOOD LIGHT <b>✳</b>&nbsp;
                  </span>
                ),
              )}
            </div>
            <button
              type="button"
              className="ticker-toggle"
              aria-pressed={tickerPaused}
              onClick={() => setTickerPaused((paused) => !paused)}
            >
              {tickerPaused ? t('Resume motion') : t('Pause motion')}
            </button>
          </div>

          <AboutSection />

          <ServicesSection />

          <section className="work section-pad" id="work">
            <Reveal>
              <SectionIntro
                kicker="Selected work · SHILO Production"
                title={
                  language === 'am' ? (
                    t('Frames from the feeling.')
                  ) : (
                    <>
                      Frames from
                      <br />
                      <em>the feeling.</em>
                    </>
                  )
                }
                side="02 — PORTFOLIO"
              >
                {t('I capture people, places, and little moments in my work.')}
              </SectionIntro>
            </Reveal>
            <div
              className="filters"
              role="group"
              aria-label={t('Filter projects')}
            >
              {filters.map((f) => (
                <button
                  className={filter === f ? 'filter active' : 'filter'}
                  key={f}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {t(f)}
                  <span>
                    {f === 'All'
                      ? String(projects.length).padStart(2, '0')
                      : String(
                          projects.filter((p) => p.category === f).length,
                        ).padStart(2, '0')}
                  </span>
                </button>
              ))}
            </div>
            <motion.div
              layout
              className="project-grid"
              transition={{
                duration: reduceMotion ? 0 : 0.35,
              }}
            >
              {shown.map((p, i) => (
                <motion.button
                  layout
                  key={p.title}
                  className={`project-card ${p.size}`}
                  onClick={(event) => {
                    projectTriggerRef.current = event.currentTarget;
                    setSelected(p);
                  }}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 14,
                        }
                  }
                  whileInView={
                    reduceMotion
                      ? undefined
                      : {
                          opacity: 1,
                          y: 0,
                        }
                  }
                  viewport={{
                    once: true,
                    amount: 0.12,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    delay: reduceMotion ? 0 : Math.min(i * 0.035, 0.14),
                    ease: [0.2, 0.7, 0.2, 1],
                  }}
                >
                  <span className="project-image">
                    <img
                      src={p.image}
                      {...responsivePhoto(
                        p.image,
                        p.width,
                        '(max-width: 650px) 46vw, (max-width: 900px) 29vw, (max-width: 1100px) 30vw, (max-width: 1500px) 22vw, 18vw',
                      )}
                      alt={`${t(p.title)} — ${t(p.isSample ? 'Sample work' : p.note)}`}
                      loading="lazy"
                      decoding="async"
                      width={p.width}
                      height={p.height}
                    />
                  </span>
                  <span className="project-caption">
                    <span className="project-meta">
                      <span
                        className={
                          p.isSample
                            ? 'project-meta-label project-meta-label--sample'
                            : 'project-meta-label'
                        }
                      >
                        {p.isSample ? t('Sample work') : t(p.note)}
                      </span>
                      <ArrowUpRight size={17} />
                    </span>
                    <span className="project-title">{t(p.title)}</span>
                    <span className="project-type">{t(p.type)}</span>
                  </span>
                </motion.button>
              ))}
            </motion.div>
            <div className="work-foot">
              <span>{t('AN OPEN-ENDED COLLECTION, ALWAYS IN PROGRESS.')}</span>
              <a href="#contact" className="under-link">
                {t('Have a project in mind?')} <ArrowUpRight size={16} />
              </a>
            </div>
          </section>

          <section className="film-band">
            <div className="film-image" />
            <div className="film-content">
              <Reveal>
                <span className="eyebrow">Moving pictures</span>
                <h2>
                  Some stories
                  <br />
                  need to <em>move.</em>
                </h2>
                <p>
                  {t(
                    'I share creative videos, cinematic moments, and behind-the-scenes content.',
                  )}
                </p>
                <a
                  className="button button-outline"
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Find my videos on TikTok <ArrowUpRight size={16} />
                </a>
              </Reveal>
            </div>
            <span className="film-vertical">
              SHILO PRODUCTION · MOTION PICTURE
            </span>
          </section>

          <section className="tiktok-videos section-pad" id="tiktok-videos">
            <Reveal className="vlog-heading">
              <span className="eyebrow">{t('Our Portfolio')}</span>
              <h2>{t('Latest Work')}</h2>
              <p>{t('Watch my selected videos on TikTok.')}</p>
            </Reveal>
            <div className="vlog-grid">
              {publishedVlogs.map((video, index) => (
                <Reveal key={video.id} delay={index * 0.06}>
                  <a
                    className="vlog-card"
                    href={video.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t('Watch TikTok video')} ${String(index + 1).padStart(2, '0')}, ${t('opens in a new tab')}`}
                  >
                    <span className="vlog-poster" aria-hidden="true">
                      <span className="vlog-poster-brand">
                        <span>SHILO PRODUCTION</span>
                        <TikTokIcon size={19} />
                      </span>
                      <span className="vlog-play">
                        <Play size={20} fill="currentColor" />
                      </span>
                      <span className="vlog-card-copy">
                        <span className="vlog-card-index">
                          {t('Video')} {String(index + 1).padStart(2, '0')}
                        </span>
                        <strong>{t('TikTok video')}</strong>
                        <span>{t('Open the original post on TikTok.')}</span>
                      </span>
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="tiktok-profile section-pad" id="tiktok">
            <Reveal>
              <SectionIntro
                kicker={t('My videos on TikTok')}
                title={
                  <>
                    Creative stories,
                    <br />
                    <em>in motion.</em>
                  </>
                }
                side="@SHILOPRODUCTION"
              >
                {t(
                  'Follow my work for creative videos, cinematic moments, and behind-the-scenes content.',
                )}
              </SectionIntro>
            </Reveal>
            <div className="tiktok-profile-card">
              <a
                className="tiktok-avatar-link"
                href={socialLinks.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('Open SHILO Production TikTok profile')}
              >
                <img
                  src={creator.profileImage}
                  {...responsivePhoto(
                    creator.profileImage,
                    852,
                    '(max-width: 650px) 126px, 180px',
                  )}
                  alt={t('SHILO Production profile')}
                  loading="lazy"
                  decoding="async"
                  width="852"
                  height="1280"
                />
                <span className="tiktok-avatar-badge">
                  <TikTokIcon size={20} />
                </span>
              </a>
              <div className="tiktok-profile-copy">
                <a
                  className="tiktok-brand-link"
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="eyebrow">SHILO PRODUCTION</span>
                  <h3>{creator.brand}</h3>
                </a>
                <a
                  className="tiktok-username"
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @shiloproduction <ArrowUpRight size={14} />
                </a>
                <p>
                  {t(
                    'Follow my work for creative videos, cinematic moments, and behind-the-scenes content.',
                  )}
                </p>
                <div className="tiktok-actions">
                  <a
                    className="button button-gold"
                    href={socialLinks.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('Watch Videos on TikTok')} <ArrowUpRight size={16} />
                  </a>
                  <a
                    className="button button-outline"
                    href={socialLinks.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('Follow on TikTok')} <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </section>
          <SocialFollow />

          <section className="process section-pad">
            <Reveal>
              <SectionIntro
                kicker={t('How I’ll work')}
                title={
                  <>
                    Good work starts
                    <br />
                    <em>with a conversation.</em>
                  </>
                }
                side="04 — THE PROCESS"
              />
            </Reveal>
            <div className="process-list">
              {[
                [
                  '01',
                  'Listen closely',
                  'First, I want to hear what matters to you and what you want people to feel.',
                ],
                [
                  '02',
                  'Find the story',
                  'I’ll shape a clear idea, a simple plan, and the details that make the work yours.',
                ],
                [
                  '03',
                  'Make the work',
                  'On the day, I’ll make space for the real moments while keeping the vision in focus.',
                ],
                [
                  '04',
                  'Make it sing',
                  'Careful editing, a little color magic and a final delivery that’s ready to share.',
                ],
              ].map(([n, t, d]) => (
                <motion.div
                  className="process-step"
                  key={n}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 12,
                        }
                  }
                  whileInView={
                    reduceMotion
                      ? undefined
                      : {
                          opacity: 1,
                          y: 0,
                        }
                  }
                  viewport={{
                    once: true,
                    amount: 0.2,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.45,
                    delay: reduceMotion ? 0 : Number(n) * 0.035,
                    ease: [0.2, 0.7, 0.2, 1],
                  }}
                >
                  <span>{n}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                  <ArrowUpRight size={17} />
                </motion.div>
              ))}
            </div>
          </section>

          <section className="contact section-pad" id="contact">
            <Reveal className="contact-intro-reveal">
              <div className="contact-intro">
                <span className="eyebrow">{t('GET IN TOUCH')}</span>
                <h2>{t('Let’s Create Something Together.')}</h2>
                <p>
                  {t(
                    'Tell me about your photography, filmmaking, or creative project. I’d be glad to discuss your ideas.',
                  )}
                </p>
              </div>
            </Reveal>
            <Reveal className="contact-info-reveal">
              <div className="contact-heading">
                <span className="eyebrow">{t('Contact information')}</span>
                <a
                  className="contact-method"
                  href={`mailto:${creator.email}`}
                  aria-label={`${t('Email')}: ${creator.email}`}
                >
                  <span className="contact-method-icon" aria-hidden="true">
                    <Mail size={18} />
                  </span>
                  <span className="contact-method-copy">
                    <span>{t('Email')}</span>
                    <strong>{creator.email}</strong>
                  </span>
                </a>
                <a
                  className="contact-method"
                  href={`tel:${creator.phone}`}
                  aria-label={t('Call SHILO Production')}
                >
                  <span className="contact-method-icon" aria-hidden="true">
                    <Phone size={18} />
                  </span>
                  <span className="contact-method-copy">
                    <span>{t('Phone / WhatsApp')}</span>
                    <strong>{creator.phone}</strong>
                  </span>
                </a>
                <p className="contact-availability">
                  {t('For project inquiries, email or call me directly.')}
                </p>
                <div
                  className="contact-social-links"
                  role="group"
                  aria-label={t('Message SHILO Production')}
                >
                  {contactSocials.map(({ platform, url, Icon }) => (
                    <a
                      className="contact-social-link"
                      data-platform={platform.toLowerCase()}
                      href={url}
                      key={platform}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t(`Open ${platform} profile`)}
                    >
                      <Icon size={20} />
                      <span>{platform}</span>
                    </a>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.12} className="contact-form-reveal">
              <form
                className="contact-form"
                onSubmit={handleSubmit}
                onChange={handleContactChange}
                noValidate
              >
                <div className="form-top">
                  <span className="eyebrow">Send a note</span>
                  <span>01 — 07</span>
                </div>
                <p className="form-note">
                  {t(
                    'Your email application will open with your message prepared. Review it and press Send to deliver your email.',
                  )}
                </p>
                <div className="contact-fields">
                  <div className="contact-form-field">
                    <label htmlFor="contact-name">Full Name</label>
                    <div className="contact-field">
                      <input
                        id="contact-name"
                        name="name"
                        placeholder="What should I call you?"
                        autoComplete="name"
                        maxLength={contactFieldLimits.name}
                        aria-invalid={Boolean(contactErrors.name)}
                        aria-describedby={
                          contactErrors.name ? 'contact-name-error' : undefined
                        }
                        required
                      />
                      {contactErrors.name && (
                        <span
                          className="contact-field-error"
                          id="contact-name-error"
                          role="alert"
                        >
                          {contactErrors.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contact-form-field">
                    <label htmlFor="contact-email">Email address</label>
                    <div className="contact-field">
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        maxLength={contactFieldLimits.email}
                        aria-invalid={Boolean(contactErrors.email)}
                        aria-describedby={
                          contactErrors.email
                            ? 'contact-email-error'
                            : undefined
                        }
                        required
                      />
                      {contactErrors.email && (
                        <span
                          className="contact-field-error"
                          id="contact-email-error"
                          role="alert"
                        >
                          {contactErrors.email}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contact-form-field">
                    <label htmlFor="contact-phone">Phone number</label>
                    <div className="contact-field">
                      <input
                        id="contact-phone"
                        type="tel"
                        name="phone"
                        placeholder="+251 …"
                        autoComplete="tel"
                        maxLength={contactFieldLimits.phone}
                        aria-invalid={Boolean(contactErrors.phone)}
                        aria-describedby={
                          contactErrors.phone
                            ? 'contact-phone-error'
                            : undefined
                        }
                      />
                      {contactErrors.phone && (
                        <span
                          className="contact-field-error"
                          id="contact-phone-error"
                          role="alert"
                        >
                          {contactErrors.phone}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contact-form-field">
                    <label htmlFor="contact-location">
                      <MapPin
                        className="contact-label-icon"
                        size={15}
                        aria-hidden="true"
                      />
                      Your Location
                      <span className="contact-optional">
                        ({t('Optional')})
                      </span>
                    </label>
                    <div className="contact-field">
                      <input
                        id="contact-location"
                        name="location"
                        placeholder="Enter your city and country"
                        autoComplete="address-level2"
                        maxLength={contactFieldLimits.location}
                        aria-invalid={Boolean(contactErrors.location)}
                        aria-describedby={
                          contactErrors.location
                            ? 'contact-location-error'
                            : undefined
                        }
                      />
                      {contactErrors.location && (
                        <span
                          className="contact-field-error"
                          id="contact-location-error"
                          role="alert"
                        >
                          {contactErrors.location}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contact-form-field">
                    <label htmlFor="contact-service">
                      What are you dreaming up?
                    </label>
                    <div className="contact-field">
                      <select
                        id="contact-service"
                        name="service"
                        defaultValue=""
                        aria-invalid={Boolean(contactErrors.service)}
                        aria-describedby={
                          contactErrors.service
                            ? 'contact-service-error'
                            : undefined
                        }
                        required
                      >
                        <option value="" disabled>
                          Choose a service
                        </option>
                        <option>Photography</option>
                        <option>Film & videography</option>
                        <option>Social content</option>
                        <option>Event coverage</option>
                        <option>Something else</option>
                      </select>
                      {contactErrors.service && (
                        <span
                          className="contact-field-error"
                          id="contact-service-error"
                          role="alert"
                        >
                          {contactErrors.service}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contact-form-field">
                    <label htmlFor="contact-subject">Subject</label>
                    <div className="contact-field">
                      <input
                        id="contact-subject"
                        name="subject"
                        placeholder="A short title for your enquiry"
                        maxLength={contactFieldLimits.subject}
                        aria-invalid={Boolean(contactErrors.subject)}
                        aria-describedby={
                          contactErrors.subject
                            ? 'contact-subject-error'
                            : undefined
                        }
                        required
                      />
                      {contactErrors.subject && (
                        <span
                          className="contact-field-error"
                          id="contact-subject-error"
                          role="alert"
                        >
                          {contactErrors.subject}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="contact-form-field contact-form-field--wide">
                    <label htmlFor="contact-details">Message</label>
                    <div className="contact-field">
                      <textarea
                        id="contact-details"
                        name="details"
                        placeholder="The date, the feeling, the big idea…"
                        rows="3"
                        maxLength={contactFieldLimits.details}
                        aria-invalid={Boolean(contactErrors.details)}
                        aria-describedby={
                          contactErrors.details
                            ? 'contact-details-error'
                            : undefined
                        }
                        required
                      />
                      {contactErrors.details && (
                        <span
                          className="contact-field-error"
                          id="contact-details-error"
                          role="alert"
                        >
                          {contactErrors.details}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="button button-gold form-submit"
                  disabled={draftRequested}
                >
                  {t('Send Message')} <ArrowRight size={16} />
                </button>
                {draftRequested && (
                  <p className="form-note" role="status">
                    {t(
                      'Your email app should open with an email draft addressed to',
                    )}{' '}
                    <a href={`mailto:${creator.email}`}>{creator.email}</a>.{' '}
                    {t('If it does not open, email me directly at')}{' '}
                    <a href={`mailto:${creator.email}`}>{creator.email}</a>.
                  </p>
                )}
                {draftError && (
                  <p className="contact-field-error" role="alert">
                    {t(
                      'Your email app could not be opened. Email me directly at',
                    )}{' '}
                    <a href={`mailto:${creator.email}`}>{creator.email}</a>.
                  </p>
                )}
                <p className="form-note">
                  {t(
                    'This form opens your email app; it does not send or store your information.',
                  )}
                </p>
              </form>
            </Reveal>
          </section>
        </main>
        <SiteFooter />

        <AnimatePresence>
          {selected && (
            <motion.div
              ref={modalRef}
              className="modal-backdrop"
              role="dialog"
              aria-modal="true"
              tabIndex={-1}
              aria-label={`${t(selected.title)} ${t('image preview')}`}
              onKeyDown={handleModalKeyDown}
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              onClick={() => setSelected(null)}
            >
              <button
                ref={modalCloseRef}
                className="modal-close"
                aria-label={t('Close image preview')}
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
              <button
                className="image-nav image-nav-prev"
                aria-label={t('Previous image')}
                onClick={(event) => {
                  event.stopPropagation();
                  const index = projects.findIndex(
                    (project) => project.title === selected.title,
                  );
                  setSelected(
                    projects[(index - 1 + projects.length) % projects.length],
                  );
                }}
              >
                <ChevronLeft />
              </button>
              <motion.div
                className="image-modal"
                initial={{
                  scale: 0.96,
                  y: 12,
                }}
                animate={{
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  scale: 0.96,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={selected.image}
                  {...responsivePhoto(
                    selected.image,
                    selected.width,
                    '(max-width: 650px) 90vw, min(78vw, 1000px)',
                  )}
                  alt={`${t(selected.title)} — ${t(selected.isSample ? 'Sample work' : selected.note)}`}
                  decoding="async"
                  width={selected.width}
                  height={selected.height}
                />
                <div>
                  <span>
                    {selected.isSample ? t('Sample work') : t(selected.note)}
                  </span>
                  <h3>{t(selected.title)}</h3>
                </div>
              </motion.div>
              <button
                className="image-nav image-nav-next"
                aria-label={t('Next image')}
                onClick={(event) => {
                  event.stopPropagation();
                  const index = projects.findIndex(
                    (project) => project.title === selected.title,
                  );
                  setSelected(projects[(index + 1) % projects.length]);
                }}
              >
                <ChevronRight />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    </Localized>
  );
}
export default App;
