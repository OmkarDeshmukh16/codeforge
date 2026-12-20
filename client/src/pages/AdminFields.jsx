import { label } from '../data/admin';
import { FiPlus, FiX } from 'react-icons/fi';
import defaults from '../data/defaults.json';
import { imageUrl } from '../data/images';

const icons = [...new Set(Object.entries(defaults)
  .filter(([key, items]) => key !== 'stats' && Array.isArray(items))
  .flatMap(([, items]) => items.map(item => item.icon).filter(Boolean)))];
const images = defaults.projects.map(project => project.image);
function Features({ value, change }) {
  return <fieldset className="cf-wide">
    <legend>Plan features</legend>
    <p>Check the features included in this plan.</p>
    {value.map((item, i) => {
      const update = patch => change(value.map((feature, n) => i === n ? { ...feature, ...patch } : feature));
      return <div className="cf-feature" key={i}>
        <input aria-label={'Include feature ' + (i + 1)} type="checkbox" checked={item.included}
          onChange={e => update({ included: e.target.checked })} />
        <input aria-label={'Feature ' + (i + 1)} value={item.text} onChange={e => update({ text: e.target.value })} required />
        <button type="button" aria-label="Remove feature" onClick={() => change(value.filter((_, n) => i !== n))}><FiX /></button>
      </div>;
    })}
    <button type="button" onClick={() => change([...value, { text: '', included: true }])}><FiPlus /> Add feature</button>
  </fieldset>;
}

function Field({ name, value, change, section }) {
  const title = label(name);
  const input = { value, onChange: e => change(e.target.value) };
  if (name === 'id') return null;
  if (typeof value === 'boolean') {
    return <label className="cf-check"><input type="checkbox" checked={value} onChange={e => change(e.target.checked)} /> {title}</label>;
  }
  if (name === 'features' && section === 'plans') return <Features value={value} change={change} />;
  if (Array.isArray(value)) {
    return <label className="cf-wide">{title} <small>One per line</small>
      <textarea rows={Math.max(3, value.length)} value={value.join('\n')} onChange={e => change(e.target.value.split('\n'))} />
    </label>;
  }
  if (name === 'icon' && section !== 'stats') {
    return <label>{title}<select {...input}>{icons.map(icon => <option key={icon} value={icon}>{label(icon.slice(2))}</option>)}</select></label>;
  }
  if (name === 'image') {
    return <div className="cf-wide cf-image">
      <label>{title}<input {...input} required list="cf-assets" placeholder="https://…" /></label>
      <datalist id="cf-assets">{images.map(file => <option key={file}>{file}</option>)}</datalist>
      {(images.includes(value) || /^https?:\/\//i.test(value)) && <img src={imageUrl(value)} alt="Project preview" />}
    </div>;
  }
  if (name === 'color') return <label>{title}<input type="color" {...input} /></label>;
  if (name === 'rating') return <label>{title}<input type="number" min={1} max={5} value={value} onChange={e => change(Number(e.target.value))} required /></label>;
  if (['bio','desc','message','problem','result','story','teamStory','a','text','note','introduction','tagline'].includes(name) || /Intro$/.test(name)) {
    return <label className="cf-wide">{title}<textarea rows={name === 'bio' ? 6 : 3} {...input} /></label>;
  }
  const url = ['portfolio','linkedin','twitter','github','link','href','mapUrl'].includes(name);
  return <label className={url ? 'cf-wide' : ''}>{title}
    <input {...input} required={['name','title','category','role','label','q'].includes(name)} />
    {name === 'link' && <small>Leave blank to open the project screenshot.</small>}
    {url && name !== 'link' && <small>Use an HTTPS address or # for an unset link.</small>}
  </label>;
}

export default function AdminFields({ section, record, setRecord }) {
  return <div className="cf-fields">
    {Object.entries(record).map(([name, value]) => (
      <Field key={name} section={section} name={name} value={value}
        change={next => setRecord({ ...record, [name]: next })} />
    ))}
  </div>;
}
