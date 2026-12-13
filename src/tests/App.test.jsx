import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import App from '../app/App.jsx';
import { socialLinks } from '../config/socialLinks.js';
import { creator } from '../data/config.js';
import { projects } from '../data/projects.js';
import { services } from '../data/services.js';
import { vlogs } from '../data/vlogs.js';
import { LanguageProvider } from '../i18n/LanguageContext.jsx';
import { translations } from '../i18n/translations.js';
import { responsivePhoto } from '../utils/responsivePhoto.js';
import {
  contactFieldLimits,
  createContactDraftUrl,
  validateContactForm,
} from '../utils/contactForm.js';

function renderApp(appProps = {}) {
  return render(
    <LanguageProvider>
      <App {...appProps} />
    </LanguageProvider>,
  );
}

describe('SHILO Production homepage', () => {
  it('renders actionable contact information and validates an empty form', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(
      within(document.querySelector('.contact'))
        .getByRole('link', {
          name: `Email: ${creator.email}`,
        })
        .getAttribute('href'),
    ).toBe(`mailto:${creator.email}`);
    expect(
      screen
        .getByRole('link', {
          name: 'Call SHILO Production',
        })
        .getAttribute('href'),
    ).toBe(`tel:${creator.phone}`);
    expect(
      document.querySelector('.contact-heading').textContent,
    ).not.toContain(creator.location);
    expect(screen.getByLabelText('Full Name').maxLength).toBe(
      contactFieldLimits.name,
    );
    expect(screen.getByLabelText('Email address').maxLength).toBe(
      contactFieldLimits.email,
    );
    expect(screen.getByLabelText('Phone number').maxLength).toBe(
      contactFieldLimits.phone,
    );
    expect(screen.getByLabelText(/Your Location/).maxLength).toBe(
      contactFieldLimits.location,
    );
    expect(screen.getByLabelText('Subject').maxLength).toBe(
      contactFieldLimits.subject,
    );
    expect(screen.getByLabelText('Message').maxLength).toBe(
      contactFieldLimits.details,
    );

    const form = document.querySelector('.contact-form');
    fireEvent.click(within(form).getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByText('Please enter your name.')).toBeTruthy();
    expect(
      screen.getByLabelText('Full Name').getAttribute('aria-invalid'),
    ).toBe('true');
    expect(document.activeElement).toBe(screen.getByLabelText('Full Name'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText('Email address'));
  });

  it('validates malformed email and location values', async () => {
    renderApp();
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Aster Bekele' },
    });
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(screen.getByLabelText('What are you dreaming up?'), {
      target: { value: 'Photography' },
    });
    fireEvent.change(screen.getByLabelText('Message'), {
      target: { value: 'Portrait session' },
    });
    fireEvent.change(screen.getByLabelText(/Your Location/), {
      target: { value: '🌍' },
    });
    fireEvent.click(
      within(document.querySelector('.contact-form')).getByRole('button', {
        name: 'Send Message',
      }),
    );

    expect(
      await screen.findByText('Please enter a valid email address.'),
    ).toBeTruthy();
    expect(
      screen.getByText('Please enter a valid city and country.'),
    ).toBeTruthy();
  });

  it('trims contact values and safely encodes the email draft content', () => {
    const identity = (value) => value;
    const { errors, values } = validateContactForm(
      {
        name: '  Aster Bekele  ',
        email: '  aster@example.com  ',
        phone: '  +251 900 000 000  ',
        location: '  Addis Ababa, Ethiopia  ',
        service: 'Photography',
        subject: ' Evening portrait ',
        details: '  Portraits & prints — a “special” day  ',
      },
      identity,
    );

    expect(errors).toEqual({});
    expect(values).toEqual({
      name: 'Aster Bekele',
      email: 'aster@example.com',
      phone: '+251 900 000 000',
      location: 'Addis Ababa, Ethiopia',
      service: 'Photography',
      subject: 'Evening portrait',
      details: 'Portraits & prints — a “special” day',
    });
    const invalid = validateContactForm(
      {
        name: '   ',
        email: 'aster@example.com',
        service: 'Photography',
        subject: 'Portrait session',
        details: '   ',
      },
      identity,
    );
    expect(invalid.errors).toEqual({
      name: 'Please enter your name.',
      details: 'Please add a few details.',
    });
    const missingSubject = validateContactForm(
      {
        name: 'Aster Bekele',
        email: 'aster@example.com',
        service: 'Photography',
        subject: '   ',
        details: 'Portrait session',
      },
      identity,
    );
    expect(missingSubject.errors.subject).toBe('Please enter a subject.');
    expect(
      validateContactForm({ ...values, location: '🌍' }, identity).errors
        .location,
    ).toBe('Please enter a valid city and country.');
    expect(
      validateContactForm({ ...values, location: 'A'.repeat(101) }, identity)
        .errors.location,
    ).toBe('Please enter a valid city and country.');
    expect(
      validateContactForm(
        { ...values, location: 'Svalbard & Jan Mayen' },
        identity,
      ).errors,
    ).toEqual({});
    expect(
      validateContactForm({ ...values, location: 'አዲስ አበባ፣ ኢትዮጵያ' }, identity)
        .errors,
    ).toEqual({});
    expect(
      validateContactForm(
        { ...values, name: 'A'.repeat(contactFieldLimits.name + 1) },
        identity,
      ).errors.name,
    ).toBe('Please enter a shorter, single-line name.');
    expect(
      validateContactForm(
        { ...values, email: `${'a'.repeat(250)}@example.com` },
        identity,
      ).errors.email,
    ).toBe('Please enter a valid email address.');
    expect(
      validateContactForm(
        { ...values, phone: '1'.repeat(contactFieldLimits.phone + 1) },
        identity,
      ).errors.phone,
    ).toBe('Please enter a shorter phone number.');
    expect(
      validateContactForm({ ...values, subject: 'Two\nlines' }, identity).errors
        .subject,
    ).toBe('Please enter a shorter, single-line subject.');
    expect(
      validateContactForm(
        { ...values, details: 'x'.repeat(contactFieldLimits.details + 1) },
        identity,
      ).errors.details,
    ).toBe('Please enter a shorter message.');
    const draft = createContactDraftUrl({
      recipient: creator.email,
      values,
      t: identity,
    });
    expect(draft).toContain(`mailto:${creator.email}?subject=`);
    expect(new URL(draft).searchParams.get('subject')).toBe('Evening portrait');
    expect(new URL(draft).searchParams.get('reply-to')).toBe(
      'aster@example.com',
    );
    expect(decodeURIComponent(draft)).toContain(
      'Portraits & prints — a “special” day',
    );
    expect(new URL(draft).searchParams.get('body')).toContain(
      'Portraits & prints — a “special” day',
    );
    expect(decodeURIComponent(draft)).toContain('Aster Bekele');
    expect(decodeURIComponent(draft)).toContain('aster@example.com');
    expect(decodeURIComponent(draft)).toContain('Addis Ababa, Ethiopia');
    expect(new URL(draft).searchParams.get('body')).toContain(
      'Portraits & prints — a “special” day',
    );
    const draftWithoutLocation = createContactDraftUrl({
      recipient: creator.email,
      values: { ...values, location: '' },
      t: identity,
    });
    expect(decodeURIComponent(draftWithoutLocation)).not.toContain('Location:');
    const longDetails = 'A detailed project brief & schedule.\n'.repeat(80);
    const longValues = validateContactForm(
      {
        ...values,
        details: longDetails,
      },
      identity,
    ).values;
    const longDraft = createContactDraftUrl({
      recipient: creator.email,
      values: longValues,
      t: identity,
    });
    expect(decodeURIComponent(longDraft)).toContain(longDetails.trim());
  });

  it('opens an email draft after a valid contact form interaction', async () => {
    const openEmailDraft = vi.fn();
    renderApp({ openEmailDraft });
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Aster Bekele' },
    });
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'aster@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Your Location/), {
      target: { value: '  Addis Ababa, Ethiopia  ' },
    });
    fireEvent.change(screen.getByLabelText('What are you dreaming up?'), {
      target: { value: 'Photography' },
    });
    fireEvent.change(screen.getByLabelText('Subject'), {
      target: { value: 'Portrait enquiry' },
    });
    fireEvent.change(screen.getByLabelText('Message'), {
      target: { value: 'Portrait session on Saturday' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByRole('status')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain(creator.email);
    expect(creator.email).toBe('tasfeyetakele@gmail.com');
    expect(openEmailDraft).toHaveBeenCalledTimes(1);
    const firstDraftUrl = new URL(openEmailDraft.mock.calls[0][0]);
    expect(firstDraftUrl.protocol).toBe('mailto:');
    expect(firstDraftUrl.pathname).toBe(creator.email);
    expect(firstDraftUrl.searchParams.get('subject')).toBe('Portrait enquiry');
    expect(firstDraftUrl.searchParams.get('body')).toContain('Aster Bekele');
    expect(firstDraftUrl.searchParams.get('body')).toContain(
      'aster@example.com',
    );
    expect(firstDraftUrl.searchParams.get('body')).toContain(
      'Location: Addis Ababa, Ethiopia',
    );
    expect(firstDraftUrl.searchParams.get('body')).toContain(
      'Portrait session on Saturday',
    );
    expect(screen.getByLabelText('Full Name').value).toBe('Aster Bekele');
    expect(screen.getByLabelText('Email address').value).toBe(
      'aster@example.com',
    );
    expect(screen.getByLabelText(/Your Location/).value).toBe(
      '  Addis Ababa, Ethiopia  ',
    );
    expect(screen.getByLabelText('Subject').value).toBe('Portrait enquiry');
    expect(screen.getByLabelText('Message').value).toBe(
      'Portrait session on Saturday',
    );
    expect(screen.getByRole('button', { name: 'Send Message' }).disabled).toBe(
      true,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));
    expect(openEmailDraft).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Send Message' })).toBeTruthy();

    const subject = screen.getByLabelText('Subject');
    fireEvent.change(subject, {
      target: { value: 'Updated portrait enquiry' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));
    expect(await screen.findByRole('status')).toBeTruthy();
    expect(openEmailDraft).toHaveBeenCalledTimes(2);
    expect(
      new URL(openEmailDraft.mock.calls[1][0]).searchParams.get('subject'),
    ).toBe('Updated portrait enquiry');
  });

  it('localizes empty contact validation messages in Amharic', async () => {
    const openEmailDraft = vi.fn();
    renderApp({ openEmailDraft });
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Switch to Amharic',
      }),
    );
    const form = document.querySelector('.contact-form');
    fireEvent.click(
      within(form).getByRole('button', {
        name: translations.am['Send Message'],
      }),
    );

    expect(
      await screen.findByText(translations.am['Please enter your name.']),
    ).toBeTruthy();
    expect(
      screen.getByText(
        translations.am[
          'Your email application will open with your message prepared. Review it and press Send to deliver your email.'
        ],
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(translations.am['Please enter your email address.']),
    ).toBeTruthy();
    expect(
      screen.getByText(translations.am['Please choose a service.']),
    ).toBeTruthy();
    expect(
      screen.getByText(translations.am['Please enter a subject.']),
    ).toBeTruthy();
    expect(
      screen.getByText(translations.am['Please add a few details.']),
    ).toBeTruthy();
  });

  it('localizes invalid contact fields in Amharic', async () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Amharic' }));
    fireEvent.change(screen.getByLabelText('ሙሉ ስም'), {
      target: { value: 'Aster Bekele' },
    });
    fireEvent.change(screen.getByLabelText(translations.am['Email address']), {
      target: { value: 'not-an-email' },
    });
    fireEvent.change(
      screen.getByLabelText(translations.am['What are you dreaming up?']),
      {
        target: { value: 'ፎቶግራፊ' },
      },
    );
    fireEvent.change(screen.getByLabelText('ርዕስ'), {
      target: { value: 'Portrait enquiry' },
    });
    fireEvent.change(screen.getByLabelText('መልዕክት'), {
      target: { value: 'Portrait session' },
    });
    fireEvent.change(
      screen.getByLabelText(new RegExp(translations.am['Your Location'])),
      {
        target: { value: '🌍' },
      },
    );
    fireEvent.click(
      within(document.querySelector('.contact-form')).getByRole('button', {
        name: translations.am['Send Message'],
      }),
    );

    expect(
      await screen.findByText(
        translations.am['Please enter a valid email address.'],
      ),
    ).toBeTruthy();
    expect(
      screen.getByText(
        translations.am['Please enter a valid city and country.'],
      ),
    ).toBeTruthy();
  });

  it('prepares a valid contact email with Amharic form labels', async () => {
    const openEmailDraft = vi.fn();
    renderApp({ openEmailDraft });
    fireEvent.click(screen.getByRole('button', { name: 'Switch to Amharic' }));
    fireEvent.change(screen.getByLabelText('ሙሉ ስም'), {
      target: { value: 'Aster Bekele' },
    });
    fireEvent.change(screen.getByLabelText(translations.am['Email address']), {
      target: { value: 'aster@example.com' },
    });
    fireEvent.change(
      screen.getByLabelText(translations.am['What are you dreaming up?']),
      {
        target: { value: 'ፎቶግራፊ' },
      },
    );
    fireEvent.change(screen.getByLabelText('ርዕስ'), {
      target: { value: 'Portrait enquiry' },
    });
    fireEvent.change(screen.getByLabelText('መልዕክት'), {
      target: { value: 'Portrait session' },
    });
    fireEvent.change(
      screen.getByLabelText(new RegExp(translations.am['Your Location'])),
      {
        target: { value: 'አዲስ አበባ፣ ኢትዮጵያ' },
      },
    );
    fireEvent.click(
      within(document.querySelector('.contact-form')).getByRole('button', {
        name: translations.am['Send Message'],
      }),
    );

    const status = await screen.findByRole('status');
    expect(status.textContent).toContain(
      translations.am[
        'Your email app should open with an email draft addressed to'
      ],
    );
    expect(status.textContent).toContain(creator.email);
    expect(openEmailDraft).toHaveBeenCalledTimes(1);
    const amharicDraft = new URL(openEmailDraft.mock.calls[0][0]);
    expect(amharicDraft.searchParams.get('reply-to')).toBe('aster@example.com');
    expect(amharicDraft.searchParams.get('body')).toContain(
      `${translations.am['Location:']} አዲስ አበባ፣ ኢትዮጵያ`,
    );
  });

  it('keeps contact values when switching languages and reports a failed handoff', async () => {
    const user = userEvent.setup();
    const openEmailDraft = vi.fn(() => {
      throw new Error('Email application unavailable');
    });
    renderApp({ openEmailDraft });
    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Aster Bekele' },
    });
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'aster@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Your Location/), {
      target: { value: 'Svalbard & Jan Mayen' },
    });
    fireEvent.change(screen.getByLabelText('Subject'), {
      target: { value: 'Portrait session' },
    });
    fireEvent.change(screen.getByLabelText('Message'), {
      target: { value: 'A multiline\nphoto session request.' },
    });

    await user.click(screen.getByRole('button', { name: 'Switch to Amharic' }));
    expect(screen.getByLabelText('ሙሉ ስም').value).toBe('Aster Bekele');
    expect(screen.getByLabelText(translations.am['Email address']).value).toBe(
      'aster@example.com',
    );
    expect(
      screen.getByLabelText(new RegExp(translations.am['Your Location'])).value,
    ).toBe('Svalbard & Jan Mayen');
    expect(screen.getByLabelText('ርዕስ').value).toBe('Portrait session');
    expect(screen.getByLabelText('መልዕክት').value).toBe(
      'A multiline\nphoto session request.',
    );

    await user.selectOptions(
      screen.getByLabelText(translations.am['What are you dreaming up?']),
      'ፎቶግራፊ',
    );
    await user.click(
      screen.getByRole('button', {
        name: translations.am['Send Message'],
      }),
    );

    expect(await screen.findByText(/የኢሜይል መተግበሪያዎን መክፈት አልተቻለም/)).toBeTruthy();
    expect(openEmailDraft).toHaveBeenCalledTimes(1);
  });

  it('opens mobile navigation and closes it after choosing a section', async () => {
    const user = userEvent.setup();
    renderApp();
    const menu = screen.getByRole('button', {
      name: 'Open menu',
    });

    await user.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');

    await user.click(
      within(
        screen.getByRole('navigation', {
          name: 'primary-navigation',
        }),
      ).getByRole('link', {
        name: 'About',
      }),
    );
    // prettier-ignore
    expect(
      screen
        .getByRole('button', {
          name: 'Open menu',
        })
        .getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('closes mobile navigation with Escape and restores focus to its toggle', async () => {
    const user = userEvent.setup();
    renderApp();
    const menu = screen.getByRole('button', {
      name: 'Open menu',
    });

    await user.click(menu);
    await user.tab();
    expect(document.activeElement).not.toBe(menu);

    await user.keyboard('{Escape}');

    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
  });

  it('points every responsive photograph candidate to an existing variant and keeps original JPEG fallbacks', () => {
    const responsiveImages = [
      ...projects.map((project) => ({
        path: project.image,
        width: project.width,
      })),
      {
        path: creator.profileImage,
        width: 852,
      },
      {
        path: creator.aboutImage,
        width: 3024,
      },
    ];

    for (const { path, width } of responsiveImages) {
      expect(existsSync(resolve('public', path.slice(1)))).toBe(true);
      const { srcSet = '' } = responsivePhoto(path, width, '100vw');
      expect(srcSet).not.toBe('');
      expect(
        srcSet
          .split(', ')
          .map((candidate) => Number.parseInt(candidate.split(' ')[1], 10)),
      ).toContain(width);

      for (const candidate of srcSet.split(', ')) {
        const [variantPath, descriptor] = candidate.split(' ');
        const pixelWidth = Number.parseInt(descriptor, 10);
        expect(pixelWidth).toBeLessThanOrEqual(width);
        expect(existsSync(resolve('public', variantPath.slice(1)))).toBe(true);
      }
    }

    expect(
      responsivePhoto('/images/outside-source.jpg', 2000, '100vw'),
    ).toEqual(
      // prettier-ignore
      {
      },
    );
  });

  it('uses existing local image assets for stylesheet backgrounds and page metadata', () => {
    const assetSources = [
      readFileSync(resolve('src/styles/brand.css'), 'utf8'),
      readFileSync(resolve('index.html'), 'utf8'),
    ];
    const imagePaths = [
      ...new Set(
        assetSources.flatMap((source) =>
          [...source.matchAll(/\/images\/[^\s'"<>)]*/g)].map(([path]) =>
            path.replace(/^https?:\/\/[^/]+/, ''),
          ),
        ),
      ),
    ];

    expect(imagePaths.length).toBeGreaterThan(0);
    for (const imagePath of imagePaths) {
      expect(existsSync(resolve('public', imagePath.slice(1)))).toBe(true);
    }
    expect(existsSync(resolve('public/favicon.svg'))).toBe(true);
  });

  it('switches to Amharic and persists the selected language', async () => {
    const user = userEvent.setup();
    const metadataSelectors = [
      ['name', 'description'],
      ['property', 'og:title'],
      ['property', 'og:description'],
      ['name', 'twitter:title'],
      ['name', 'twitter:description'],
    ];
    metadataSelectors.forEach(([attribute, value]) => {
      const selector = `meta[${attribute}="${value}"]`;
      if (!document.querySelector(selector)) {
        const meta = document.createElement('meta');
        meta.setAttribute(attribute, value);
        document.head.append(meta);
      }
    });
    renderApp();
    const aboutCopy =
      'I create photography, films, and social media content. I begin every project by listening to your ideas and understanding your story. Creativity, attention to detail, and respect for the people in front of my camera guide my work. My goal is to create meaningful visuals that capture genuine moments and tell stories with authenticity.';
    expect(
      screen.getByRole('heading', {
        name: 'A LITTLE ABOUT ME',
      }),
    ).toBeTruthy();
    expect(document.querySelector('.about-copy .body-copy').textContent).toBe(
      aboutCopy,
    );
    expect(
      [...document.querySelectorAll('.brand small')].every(
        (slogan) => slogan.textContent === 'I CAPTURE MOMENTS · I TELL STORIES',
      ),
    ).toBe(true);
    expect(document.querySelector('.footer-slogan').textContent).toBe(
      creator.tagline,
    );
    expect(document.title).toBe('SHILO Production — Photographer & Filmmaker');
    expect(
      document.querySelector('meta[name="description"]').content,
    ).toContain('I create photography, films, and social media content');
    expect(
      document.querySelector('meta[property="og:description"]').content,
    ).toBe(document.querySelector('meta[name="description"]').content);
    expect(
      document.querySelector('meta[name="twitter:description"]').content,
    ).toBe(document.querySelector('meta[name="description"]').content);
    expect(document.querySelector('.service-card p').textContent).toBe(
      services[0].text,
    );
    expect(document.body.textContent).toMatch(/I create|I capture|I tell/);
    expect(document.body.textContent).not.toMatch(
      /\b(we|our|us|company|agency|team)\b/i,
    );
    expect(screen.getByLabelText('Full Name')).toBeTruthy();
    expect(screen.getByLabelText('Email address')).toBeTruthy();
    expect(screen.getByLabelText('Phone number')).toBeTruthy();
    expect(screen.getByLabelText(/Your Location/)).toBeTruthy();
    expect(
      screen.getByPlaceholderText('Enter your city and country'),
    ).toBeTruthy();
    expect(screen.getByLabelText('What are you dreaming up?')).toBeTruthy();
    expect(screen.getByLabelText('Message')).toBeTruthy();
    expect(
      screen.getByRole('link', {
        name: 'Message on WhatsApp',
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('link', {
        name: 'Open Telegram',
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('group', {
        name: 'Message SHILO Production',
      }),
    ).toBeTruthy();

    await user.click(
      screen.getByRole('button', {
        name: 'Switch to Amharic',
      }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'ስለ እኔ በጥቂቱ',
      }),
    ).toBeTruthy();
    expect(document.querySelector('.about-copy .body-copy').textContent).toBe(
      translations.am[aboutCopy],
    );
    expect(
      screen.getByRole('heading', {
        name: translations.am['Let’s Create Something Together.'],
      }),
    ).toBeTruthy();
    expect(document.querySelector('.hero-place')).toBeNull();
    expect(
      screen.getByLabelText(new RegExp(translations.am['Your Location'])),
    ).toBeTruthy();
    expect(
      screen.getByPlaceholderText(
        translations.am['Enter your city and country'],
      ),
    ).toBeTruthy();
    expect(document.querySelector('.hero-caption').textContent).toContain(
      translations.am['I CAPTURE MOMENTS · I TELL STORIES'],
    );
    expect(
      [...document.querySelectorAll('.brand small')].every(
        (slogan) =>
          slogan.textContent ===
          translations.am['I CAPTURE MOMENTS · I TELL STORIES'],
      ),
    ).toBe(true);
    expect(document.querySelector('.footer-slogan').textContent).toBe(
      translations.am[creator.tagline],
    );
    expect(document.title).toBe('SHILO Production — የፎቶግራፍ አንሺና የፊልም ፈጣሪ');
    expect(
      document.querySelector('meta[name="description"]').content,
    ).toContain('እውነተኛ አፍታዎችን');
    expect(document.querySelector('meta[property="og:title"]').content).toBe(
      document.title,
    );
    expect(
      document.querySelector('meta[property="og:description"]').content,
    ).toBe(document.querySelector('meta[name="description"]').content);
    expect(document.querySelector('meta[name="twitter:title"]').content).toBe(
      document.title,
    );
    expect(
      document.querySelector('meta[name="twitter:description"]').content,
    ).toBe(document.querySelector('meta[name="description"]').content);
    expect(document.querySelector('.hero-copy').textContent).toContain(
      translations.am[creator.tagline],
    );
    expect(document.querySelector('.hero-copy').textContent).toContain(
      translations.am[creator.heroDescription],
    );
    expect(document.querySelector('.photo-label').textContent.trim()).toBe(
      translations.am['THE PERSON BEHIND THE LENS'],
    );
    expect(document.querySelector('.about-copy .lead').textContent).toBe(
      translations.am[
        'I believe the best images do more than show you something; they help you feel it.'
      ],
    );
    expect(document.querySelector('.about-copy .body-copy').textContent).toBe(
      translations.am[
        'I create photography, films, and social media content. I begin every project by listening to your ideas and understanding your story. Creativity, attention to detail, and respect for the people in front of my camera guide my work. My goal is to create meaningful visuals that capture genuine moments and tell stories with authenticity.'
      ],
    );
    const aboutPortrait = screen.getByRole('img', {
      name: translations.am['Portrait of the SHILO Production creator'],
    });
    expect(aboutPortrait.getAttribute('src')).toBe(creator.aboutImage);
    expect(aboutPortrait.getAttribute('width')).toBe('3024');
    expect(aboutPortrait.getAttribute('height')).toBe('4032');
    expect(aboutPortrait.getAttribute('srcSet')).toContain(
      '/images/optimized/photo20-1600.webp 1600w',
    );
    services.forEach((service, index) => {
      expect(translations.am[service.title]).toBeTruthy();
      expect(translations.am[service.text]).toBeTruthy();
      expect(
        document.querySelectorAll('.service-card h3')[index].textContent,
      ).toBe(translations.am[service.title]);
      expect(
        document.querySelectorAll('.service-card p')[index].textContent,
      ).toBe(translations.am[service.text]);
    });
    expect(document.querySelector('.footer-description').textContent).toBe(
      translations.am[creator.bio],
    );
    expect(document.querySelector('.service-card p').textContent).toBe(
      translations.am[services[0].text],
    );
    expect(screen.getAllByText(translations.am['Sample work']).length).toBe(
      projects.filter((project) => project.isSample).length,
    );
    expect(
      translations.am['Watch selected SHILO Production videos on TikTok.'],
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        name: 'ከSHILO Production ጋር ይገናኙ',
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: translations.am['Pause motion'],
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: translations.am['Switch to English'],
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('img', {
        name: translations.am['Portrait of the SHILO Production creator'],
      }),
    ).toBeTruthy();
    expect(document.querySelector('#tiktok-videos h2').textContent).toBe(
      translations.am['Latest Work'],
    );
    expect(
      document.querySelector('#tiktok-videos .vlog-heading .eyebrow')
        .textContent,
    ).toBe(translations.am['Our Portfolio']);
    expect(
      document.querySelector('#tiktok-videos .vlog-heading p').textContent,
    ).toBe(translations.am['Watch my selected videos on TikTok.']);
    expect(screen.getAllByText(translations.am['TikTok video'])).toHaveLength(
      4,
    );
    expect(
      screen.getAllByText(translations.am['Open the original post on TikTok.']),
    ).toHaveLength(4);
    expect(document.documentElement.lang).toBe('am');
    expect(localStorage.getItem('shilo-production-language')).toBe('am');
    expect(
      screen.getByRole('link', {
        name: translations.am['Message on WhatsApp'],
      }),
    ).toBeTruthy();
    expect(
      screen.getAllByRole('link', {
        name: translations.am['Open SHILO Production on Telegram'],
      }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', {
        name: translations.am['Message SHILO Production on WhatsApp'],
      }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole('group', {
        name: translations.am['Message SHILO Production'],
      }),
    ).toBeTruthy();
    expect(screen.getByLabelText('ሙሉ ስም')).toBeTruthy();
    expect(
      screen.getByLabelText(translations.am['Email address']),
    ).toBeTruthy();
    expect(screen.getByLabelText('ስልክ ቁጥር')).toBeTruthy();
    expect(
      screen.getByLabelText(translations.am['What are you dreaming up?']),
    ).toBeTruthy();
    expect(screen.getByLabelText('መልዕክት')).toBeTruthy();
    expect(screen.getByLabelText('ርዕስ')).toBeTruthy();
    expect(
      screen.getByRole('heading', {
        name: 'ከSHILO Production ጋር ይገናኙ',
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: translations.am['Open menu'],
      }),
    ).toBeTruthy();

    projects.forEach((project, index) => {
      expect(translations.am[project.title]).toBeTruthy();
      expect(translations.am[project.note]).toBeTruthy();
      expect(
        document.querySelectorAll('.project-title')[index].textContent,
      ).toBe(translations.am[project.title]);
    });
  });

  it('localizes portfolio filters, lightbox controls, and navigation states', async () => {
    renderApp();
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Switch to Amharic',
      }),
    );

    const menu = screen.getByRole('button', {
      name: translations.am['Open menu'],
    });
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(
      screen.getByRole('button', {
        name: translations.am['Close menu'],
      }),
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', {
        name: translations.am['Close menu'],
      }),
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: /^ዝግጅቶች/,
      }),
    );
    const project = screen.getByRole('button', {
      name: /የማይረሳ ቀን/,
    });
    fireEvent.click(project);
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', {
        name: translations.am['Close image preview'],
      }),
    ).toBeTruthy();
    expect(
      within(dialog).getByRole('button', {
        name: translations.am['Next image'],
      }),
    ).toBeTruthy();
  });

  it('provides semantic page landmarks and alternative text for content images', () => {
    renderApp();

    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('main')).toBeTruthy();
    expect(screen.getByRole('contentinfo')).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);

    document.querySelectorAll('img').forEach((image) => {
      expect(image.hasAttribute('alt')).toBe(true);
      expect(image.alt.trim()).not.toBe('');
    });
  });

  it('renders four verified Vlog links that open the original TikTok posts safely', () => {
    renderApp();

    const vlogTitle = document
      .querySelector('#tiktok-videos h2')
      .textContent.replace(/\s+/g, '');
    expect(vlogTitle).toBe('LatestWork');
    expect(
      document.querySelector('#tiktok-videos .vlog-heading .eyebrow')
        .textContent,
    ).toBe('Our Portfolio');
    expect(
      document.querySelector('#tiktok-videos .vlog-heading p').textContent,
    ).toBe('Watch my selected videos on TikTok.');
    const cards = [...document.querySelectorAll('.vlog-card')];
    expect(cards).toHaveLength(4);

    cards.forEach((card, index) => {
      expect(card.getAttribute('href')).toBe(vlogs[index].videoUrl);
      expect(card.target).toBe('_blank');
      expect(card.rel).toContain('noopener');
      expect(card.rel).toContain('noreferrer');
      expect(card.getAttribute('aria-label')).toBe(
        `Watch TikTok video ${String(index + 1).padStart(2, '0')}, opens in a new tab`,
      );
      expect(within(card).getByText('TikTok video')).toBeTruthy();
      expect(
        within(card).getByText('Open the original post on TikTok.'),
      ).toBeTruthy();
    });

    expect(translations.am['Our Portfolio']).toBeTruthy();
    expect(translations.am['Latest Work']).toBeTruthy();
    expect(translations.am['Watch my selected videos on TikTok.']).toBeTruthy();
    expect(translations.am['TikTok video']).toBeTruthy();
    expect(translations.am['Open the original post on TikTok.']).toBeTruthy();
  });

  it('filters portfolio projects by category', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(
      screen
        .getByRole('button', {
          name: /^All/,
        })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen
        .getByRole('button', {
          name: /^Events/,
        })
        .getAttribute('aria-pressed'),
    ).toBe('false');

    await user.click(
      screen.getByRole('button', {
        name: /^Events/,
      }),
    );

    expect(
      screen.getByRole('button', {
        name: /A Day to Remember/,
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', {
        name: /The Celebration/,
      }),
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', {
        name: /Into the Golden Hour/,
      }),
    ).toBeNull();
    expect(
      screen
        .getByRole('button', {
          name: /^Events/,
        })
        .getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen
        .getByRole('button', {
          name: /^All/,
        })
        .getAttribute('aria-pressed'),
    ).toBe('false');
  });

  it('counts only non-sample work in the homepage portfolio summary', () => {
    renderApp();

    expect(document.querySelector('.hero-proof-count').textContent).toBe('10');
  });

  it('opens the portfolio lightbox, closes with Escape, and restores focus', async () => {
    const user = userEvent.setup();
    renderApp();
    const project = screen.getByRole('button', {
      name: /Into the Golden Hour/,
    });

    await user.click(project);

    const dialog = screen.getByRole('dialog');
    const closeButton = within(dialog).getByRole('button', {
      name: 'Close image preview',
    });
    expect(document.activeElement).toBe(closeButton);

    const nextButton = within(dialog).getByRole('button', {
      name: 'Next image',
    });
    await user.tab({
      shift: true,
    });
    expect(document.activeElement).toBe(nextButton);
    await user.tab();
    expect(document.activeElement).toBe(closeButton);

    await user.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(project));
  });

  it('keeps configured social destinations secure and unchanged', () => {
    renderApp();

    for (const [platform, url] of Object.entries(socialLinks)) {
      const links = [...document.querySelectorAll('a[href]')].filter(
        (link) => link.getAttribute('href') === url,
      );
      expect(
        links.length,
        `${platform} should have a visible link`,
      ).toBeGreaterThan(0);
      for (const link of links) {
        expect(link.target).toBe('_blank');
        expect(link.rel).toContain('noopener');
        expect(link.rel).toContain('noreferrer');
      }
    }
  });
});
