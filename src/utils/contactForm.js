const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values, t) {
  const normalized = {
    name: String(values.name || '').trim(),
    email: String(values.email || '').trim(),
    phone: String(values.phone || '').trim(),
    service: String(values.service || '').trim(),
    subject: String(values.subject || '').trim(),
    details: String(values.details || '').trim(),
  };
  const errors = {};

  if (!normalized.name) errors.name = t('Please enter your name.');
  if (!normalized.email) {
    errors.email = t('Please enter your email address.');
  } else if (!emailPattern.test(normalized.email)) {
    errors.email = t('Please enter a valid email address.');
  }
  if (!normalized.service) errors.service = t('Please choose a service.');
  if (!normalized.subject) errors.subject = t('Please enter a subject.');
  if (!normalized.details) errors.details = t('Please add a few details.');

  return {
    errors,
    values: normalized,
  };
}

export function createContactDraftUrl({ recipient, values, t }) {
  const body = `${t('Name:')} ${values.name}\n${t('Email:')} ${values.email}\n${t('Phone:')} ${values.phone || t('Not provided')}\n${t('Service:')} ${t(values.service)}\n\n${values.details}`;
  return `mailto:${recipient}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`;
}
