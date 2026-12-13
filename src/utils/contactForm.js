const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const contactFieldLimits = {
  name: 120,
  email: 254,
  phone: 50,
  location: 100,
  subject: 160,
  details: 5000,
};
const locationCharacterPattern = /^[\p{L}\p{M}\p{N}\p{P}\p{Zs}]+$/u;
const controlCharacterPattern = /[\u0000-\u001f\u007f]/;
const encodeMailtoValue = (value) =>
  encodeURIComponent(value).replace(
    /[!'()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );

export function validateContactForm(values, t) {
  const normalized = {
    name: String(values.name ?? '').trim(),
    email: String(values.email ?? '').trim(),
    phone: String(values.phone ?? '').trim(),
    location: String(values.location ?? '').trim(),
    service: String(values.service ?? '').trim(),
    subject: String(values.subject ?? '').trim(),
    details: String(values.details ?? '').trim(),
  };
  const errors = {};

  if (!normalized.name) errors.name = t('Please enter your name.');
  else if (
    normalized.name.length > contactFieldLimits.name ||
    controlCharacterPattern.test(normalized.name)
  ) {
    errors.name = t('Please enter a shorter, single-line name.');
  }
  if (!normalized.email) {
    errors.email = t('Please enter your email address.');
  } else if (
    normalized.email.length > contactFieldLimits.email ||
    !emailPattern.test(normalized.email)
  ) {
    errors.email = t('Please enter a valid email address.');
  }
  if (normalized.phone && normalized.phone.length > contactFieldLimits.phone) {
    errors.phone = t('Please enter a shorter phone number.');
  }
  if (normalized.location) {
    if (
      normalized.location.length > contactFieldLimits.location ||
      !locationCharacterPattern.test(normalized.location) ||
      !/[\p{L}\p{N}]/u.test(normalized.location)
    ) {
      errors.location = t('Please enter a valid city and country.');
    }
  }
  if (!normalized.service) errors.service = t('Please choose a service.');
  if (!normalized.subject) {
    errors.subject = t('Please enter a subject.');
  } else if (
    normalized.subject.length > contactFieldLimits.subject ||
    controlCharacterPattern.test(normalized.subject)
  ) {
    errors.subject = t('Please enter a shorter, single-line subject.');
  }
  if (!normalized.details) errors.details = t('Please add a few details.');
  else if (normalized.details.length > contactFieldLimits.details) {
    errors.details = t('Please enter a shorter message.');
  }

  return {
    errors,
    values: normalized,
  };
}

export function createContactDraftUrl({ recipient, values, t }) {
  const lines = [
    `${t('Name:')} ${values.name}`,
    `${t('Email:')} ${values.email}`,
    `${t('Phone:')} ${values.phone || t('Not provided')}`,
    `${t('Service:')} ${t(values.service)}`,
  ];
  if (values.location) lines.push(`${t('Location:')} ${values.location}`);
  const body = `${lines.join('\n')}\n\n${values.details}`;
  const headers = [`subject=${encodeMailtoValue(values.subject)}`];
  if (values.email) headers.push(`reply-to=${encodeMailtoValue(values.email)}`);
  headers.push(`body=${encodeMailtoValue(body)}`);
  return `mailto:${recipient}?${headers.join('&')}`;
}
