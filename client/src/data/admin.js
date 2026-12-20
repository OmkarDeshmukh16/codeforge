import defaults from './defaults.json';

const labels = {
  q: 'Question', a: 'Answer', desc: 'Description', val: 'Value', tech: 'Technologies',
  href: 'Web address', to: 'Page path', image: 'Image filename or URL', link: 'Project URL',
  linkOnHome: 'Enable homepage link', linkLabel: 'Custom link label', portfolio: 'Portfolio URL',
  number: 'WhatsApp number with country code', primaryEmailLink: 'Primary email destination',
};
export function label(key) {
  return labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
}

export function cleanRecord(record) {
  return Object.fromEntries(Object.entries(record).map(([key, value]) => [
    key, Array.isArray(value) ? value.filter(item => typeof item !== 'string' || item.trim()) : value,
  ]));
}

export function newRecord(section, items) {
  const sample = defaults[section][0];
  const item = {};
  for (const [key, value] of Object.entries(sample)) {
    if (Array.isArray(value)) item[key] = [];
    else if (typeof value !== 'string' || ['icon','color'].includes(key)) item[key] = value;
    else item[key] = ['linkedin','github','twitter','href','portfolio'].includes(key) ? '#' : '';
  }
  if (section === 'projects') {
    item.id = Math.max(0, ...items.map(p => p.id)) + 1;
    item.linkOnHome = true;
  }
  if (section === 'plans') item.popular = false;
  return item;
}
