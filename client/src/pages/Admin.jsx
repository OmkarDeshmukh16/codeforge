import { createElement, useCallback, useEffect, useState } from 'react';
import {
  FiArrowDown, FiArrowUp, FiArrowLeft, FiCheck, FiCode, FiEdit2, FiExternalLink,
  FiGrid, FiHome, FiInbox, FiLayers, FiLock, FiLogOut, FiMessageSquare, FiPlus,
  FiSettings, FiTag, FiTrash2, FiUsers, FiBookOpen, FiPhone, FiStar,
} from 'react-icons/fi';
import { request } from '../data/api';
import { imageUrl } from '../data/images';
import AdminFields from './AdminFields';
import { cleanRecord, newRecord, label } from '../data/admin';
import './Admin.css';

const groups = [
  ['Portfolio', FiGrid, { projects: 'Projects', portfolioPage: 'Page text' }],
  ['Team', FiUsers, { team: 'Members', teamPage: 'Page text & hiring' }],
  ['Home', FiHome, { homePage: 'Page text', homeServices: 'Featured services', stats: 'Statistics', metrics: 'Results', testimonials: 'Testimonials' }],
  ['Services', FiLayers, { services: 'Services', process: 'Process', servicesPage: 'Page text' }],
  ['Pricing', FiTag, { plans: 'Plans', faqs: 'FAQs', pricingPage: 'Page text' }],
  ['About', FiBookOpen, { aboutPage: 'Page text', values: 'Values', milestones: 'Milestones', aboutStats: 'Statistics' }],
  ['Contact', FiPhone, { contactInfo: 'Contact details', contactPage: 'Page text & map', whatsAppBtnPage: 'WhatsApp' }],
  ['Reviews', FiStar, { reviews: 'Moderation', reviewsPage: 'Page text' }],
  ['Site settings', FiSettings, { navbarPage: 'Brand', navLinks: 'Navigation', footerPage: 'Footer', footerCompany: 'Company links', footerServices: 'Service links', footerSupport: 'Support links', socials: 'Social links' }],
  ['Messages', FiInbox, { messages: 'Enquiries' }],
  ['Subscribers', FiMessageSquare, { subscribers: 'Newsletter' }],
];
const inbox = ['messages', 'reviews', 'subscribers'];
const brand = <div className="cf-brand"><span><FiCode /></span> CodeForge</div>;
const titleOf = item => item.name || item.title || item.label || item.q;
const time = date => new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function Inbox({ section, api }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setError('');
      const records = await api('/admin/' + section + '?page=' + page);
      if (!records.data.length && page > 1) setPage(page - 1);
      else setResult(records);
    } catch (e) { setError(e.message); }
  }, [api, page, section]);
  useEffect(() => { load(); }, [load]);

  async function update(item) {
    const remove = section === 'subscribers';
    if (remove && !window.confirm('Unsubscribe ' + item.email + '?')) return;
    setBusy(true);
    try {
      const field = section === 'reviews' ? 'hidden' : 'read';
      await api('/admin/' + section + '/' + item._id, remove ? 'DELETE' : 'PATCH', remove ? undefined : { [field]: !item[field] });
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  return <>
    <div className="cf-tools"><strong>{result ? result.count + ' ' + section : 'Loading…'}</strong>
      <button onClick={load} disabled={busy}>Refresh</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {result?.count === 0 && <div className="cf-empty">No {section} yet.</div>}
    {result?.data.map(item => <article className="cf-message" key={item._id}>
      <div className="cf-tools">
        <strong>{item.name || item.email}</strong>
        <small>{time(item.createdAt)}</small>
      </div>
      {section === 'messages' && <>
        <p>{item.email} {item.phone}</p>
        <strong>{item.subject}</strong>
      </>}
      {section === 'reviews' && <p>{item.rating}/5 · {item.role} · {item.hidden ? 'Hidden' : 'Public'}</p>}
      {item.message && <p className="cf-body">{item.message}</p>}
      <button disabled={busy} onClick={() => update(item)}>
        {section === 'reviews' ? (item.hidden ? 'Show review' : 'Hide review')
          : section === 'messages' ? (item.read ? 'Mark unread' : 'Mark read') : 'Unsubscribe'}
      </button>
    </article>)}
    {result?.count > 30 && <div className="cf-tools">
      <button disabled={busy || page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      Page {page}
      <button disabled={busy || page * 30 >= result.count} onClick={() => setPage(page + 1)}>Next</button>
    </div>}
  </>;
}

function Item({ item, index, size, edit, move, remove, busy }) {
  const title = titleOf(item);
  const details = item.role || item.highlight || item.tagline || item.desc || item.a || item.value
    || item.val || item.lines?.join(' · ') || item.to || item.href || item.text;
  return <article className="cf-row">
    {item.image ? <img className="cf-thumb" src={imageUrl(item.image)} alt="" /> :
      <span className="cf-avatar" style={{ background: item.color }}>{item.initials || String(index + 1).padStart(2,'0')}</span>}
    <div className="cf-info">
      <strong>{title}</strong>
      <p>{details}</p>
      {item.category && <small>{item.category} · {[item.showOnHome && 'Home', item.showInPortfolio && 'Portfolio'].filter(Boolean).join(' + ') || 'Hidden'}</small>}
    </div>
    <div className="cf-actions">
      <button disabled={busy || !index} aria-label={'Move up ' + title} onClick={() => move(-1)}><FiArrowUp /></button>
      <button disabled={busy || index === size - 1} aria-label={'Move down ' + title} onClick={() => move(1)}><FiArrowDown /></button>
      <button disabled={busy} onClick={edit} aria-label={'Edit ' + title}><FiEdit2 /> Edit</button>
      <button disabled={busy} className="cf-remove" aria-label={'Remove ' + title} onClick={remove}><FiTrash2 /></button>
    </div>
  </article>;
}

export default function Admin() {
  const [site, setSite] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [section, setSection] = useState('projects');
  const [editor, setEditor] = useState(null);
  const [group, , tabs] = groups.find(([, , options]) => Object.hasOwn(options, section));
  const items = site?.sections[section];
  const isList = Array.isArray(items);
  const api = useCallback(async (...args) => {
    try { return await request(...args); }
    catch (e) {
      if (e.status === 401) {
        setSite(null);
        setError(e.message);
      }
      throw e;
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        await request('/admin/session');
        const data = await request('/content');
        if (active) setSite(data);
      } catch (e) {
        if (active && e.status !== 401) setError(e.message);
      } finally {
        if (active) setChecking(false);
      }
    }
    check();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!editor) return;
    const warn = event => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [editor]);

  async function login(event) {
    event.preventDefault();
    const password = event.currentTarget.elements.password.value;
    setBusy(true);
    setError('');
    try {
      await request('/admin/login', 'POST', { password });
      await request('/admin/session');
      setSite(await request('/content'));
      setEditor(null);
      setNotice('');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  function navigate(key) {
    if (editor && !window.confirm('Discard unpublished changes?')) return false;
    setSection(key);
    setEditor(null);
    setError('');
    setNotice('');
    window.scrollTo(0, 0);
    return true;
  }

  async function logout() {
    if (!navigate('projects')) return;
    setBusy(true);
    try {
      await api('/admin/logout', 'POST');
      setSite(null);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function publish(value) {
    setBusy(true);
    setNotice('');
    setError('');
    try {
      const data = await api('/admin/content/' + section, 'PUT', { revision: site.revision, value });
      setSite(data);
      setEditor(null);
      setNotice('Changes published.');
    } catch (e) { setError(e.message); }
    finally {
      setBusy(false);
      window.scrollTo(0, 0);
    }
  }

  function edit(record, index) {
    setError('');
    setNotice('');
    setEditor({ record, index });
    window.scrollTo(0, 0);
  }

  function save(event) {
    event.preventDefault();
    const record = cleanRecord(editor.record);
    if (!isList) return publish(record);
    const next = [...items];
    next[editor.index] = record;
    publish(next);
  }

  function move(index, offset) {
    const next = [...items];
    next.splice(index + offset, 0, ...next.splice(index, 1));
    publish(next);
  }

  if (!site) return <main className="cf-admin cf-login">
    <form onSubmit={login}>
      {brand}
      <h1>Admin sign in</h1>
      <p>Manage website content and enquiries.</p>
      {error && <p role="alert">{error}</p>}
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="cf-primary" disabled={checking || busy}><FiLock /> {checking || busy ? 'Checking…' : 'Sign in'}</button>
      <a href="/"><FiArrowLeft /> Back to website</a>
    </form>
  </main>;

  return <div className="cf-admin cf-workspace">
    <aside>
      {brand}
      <nav aria-label="Admin sections">
        {groups.map(([name, icon, options]) =>
          <button key={name} disabled={busy} aria-current={group === name ? 'page' : undefined}
            onClick={() => navigate(Object.keys(options)[0])}>{createElement(icon)} {name}</button>)}
      </nav>
      <button onClick={logout} disabled={busy}><FiLogOut /> Sign out</button>
    </aside>
    <main>
      <header>
        <div><small>Website admin</small><h1>{group}</h1></div>
        <a href="/" target="_blank" rel="noreferrer">View website <FiExternalLink /></a>
      </header>
      {Object.keys(tabs).length > 1 && <div className="cf-tabs">
        {Object.entries(tabs).map(([key, name]) => <button key={key} disabled={busy}
          aria-pressed={section === key} onClick={() => navigate(key)}>{name}</button>)}
      </div>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status"><FiCheck /> {notice}</p>}
      {inbox.includes(section) ? <Inbox key={section} section={section} api={api} /> :
        editor ? <form className="cf-panel" onSubmit={save}>
          <div className="cf-tools">
            <h2>{isList ? (editor.index === items.length ? 'Add item' : titleOf(items[editor.index])) : tabs[section]}</h2>
            <button type="button" disabled={busy} onClick={() => navigate(section)}>Cancel</button>
          </div>
          <AdminFields section={section} record={editor.record} setRecord={record => setEditor({ ...editor, record })} />
          <div className="cf-save">
            <button type="submit" className="cf-primary" disabled={busy}><FiCheck /> {busy ? 'Publishing…' : 'Publish changes'}</button>
          </div>
        </form> : isList ? <>
          <div className="cf-tools">
            <strong>{items.length} {items.length === 1 ? 'item' : 'items'}</strong>
            <button className="cf-primary" disabled={busy} onClick={() => edit(newRecord(section, items), items.length)}><FiPlus /> Add item</button>
          </div>
          <div className="cf-list">
            {items.map((item, index) => <Item key={index} item={item} index={index} size={items.length} busy={busy}
              edit={() => edit(item, index)} move={offset => move(index, offset)}
              remove={() => {
                if (window.confirm('Remove “' + titleOf(item) + '” from the website?')) publish(items.filter((_, i) => i !== index));
              }} />)}
          </div>
        </> : <section className="cf-panel">
          <div className="cf-tools">
            <h2>{tabs[section]}</h2>
            <button className="cf-primary" disabled={busy} onClick={() => edit(items)}><FiEdit2 /> Edit</button>
          </div>
          <dl>{Object.entries(items).map(([key, value]) =>
            <div key={key}><dt>{label(key)}</dt><dd>{Array.isArray(value) ? value.join(' · ') : value}</dd></div>)}</dl>
        </section>}
      <div className="cf-updated">Last published {time(site.updatedAt)}</div>
    </main>
  </div>;
}
