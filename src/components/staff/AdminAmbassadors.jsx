import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Mail, Phone, MapPin, Linkedin, Github, Instagram, X, Loader2, Link2, Copy, FileText } from 'lucide-react';
import { paths } from '../../router';
import { api } from '../../services/adminApi';

/** Staff view of Student Ambassador applications: uploaded photo or PDF, full details, past experience, status. */
const STATUS = ['new', 'shortlisted', 'approved', 'rejected'];
const TONE = { new: 'bg-sky-50 text-sky-700', shortlisted: 'bg-amber-50 text-amber-700', approved: 'bg-emerald-50 text-emerald-700', rejected: 'bg-slate-100 text-slate-500' };
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
const month = (m) => (m ? new Date(`${m}-01`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '');
const Row = ({ label, value }) => (value ? <div className="grid grid-cols-[150px_1fr] gap-2 py-1.5 border-b border-slate-100 text-sm"><span className="text-slate-500">{label}</span><span className="text-slate-800 break-words whitespace-pre-wrap">{value}</span></div> : null);
const link = (u) => (u && !/^https?:\/\//.test(u) ? `https://${u}` : u);
const isPdf = (d) => String(d || '').startsWith('data:application/pdf');
// browsers block opening data: links directly, so the upload opens through a temporary blob link
function openUpload(data) {
  try {
    const [head, b64] = String(data).split(',');
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: head.slice(5, head.indexOf(';')) }));
    window.open(url, '_blank', 'noopener');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch { /* unreadable upload */ }
}
const Thumb = ({ data, name, className }) => (isPdf(data)
  ? <span className={`${className} flex flex-col items-center justify-center bg-rose-50 text-rose-600`}><FileText className="w-7 h-7" /><span className="text-[10px] font-bold">PDF</span></span>
  : <img src={data} alt={name} className={`${className} object-cover bg-slate-100`} />);

export default function AdminAmbassadors({ notify }) {
  const [apps, setApps] = useState(null);
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const load = useCallback(async () => {
    try { const r = await api.getAmbassadors(); setApps(r.applications || []); } catch (e) { notify?.(e.message || 'Could not load applications', 'error'); setApps([]); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);

  const setStatus = async (id, status) => {
    try { const r = await api.setAmbassadorStatus(id, status); setApps(list => list.map(a => (a.id === id ? r.application : a))); if (open?.id === id) setOpen(r.application); notify?.(`Marked ${status}`); }
    catch (e) { notify?.(e.message || 'Could not update', 'error'); }
  };

  if (!apps) return <div className="p-10 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-slate-400" /></div>;
  const shown = filter === 'all' ? apps : apps.filter(a => a.status === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Student Ambassador applications</h2>
          <p className="text-sm text-slate-500">{apps.length} total · {apps.filter(a => a.doneBefore === 'yes').length} with past experience</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', ...STATUS].map(s => <button key={s} onClick={() => setFilter(s)} className={`h-9 px-3 rounded-xl text-[13px] font-semibold capitalize ${filter === s ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{s}</button>)}
          <button onClick={load} className="h-9 px-3 rounded-xl text-[13px] font-semibold bg-white border border-slate-200 inline-flex items-center gap-1.5"><RefreshCw className="w-4 h-4" />Refresh</button>
        </div>
      </div>

      {shown.length === 0 ? <div className="bg-white rounded-3xl p-10 text-center text-slate-500">No applications yet.</div> : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {shown.map(a => (
            <button key={a.id} onClick={() => setOpen(a)} className="text-left bg-white rounded-3xl border border-slate-100 p-5 hover:shadow-md transition">
              <div className="flex items-center gap-4">
                <Thumb data={a.photo} name={a.name} className="w-16 h-16 rounded-full shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-slate-800 truncate">{a.name}</p>
                  <p className="text-sm text-slate-500 truncate">{a.college}</p>
                  <span className={`mt-1 inline-flex px-2 py-0.5 rounded-full text-[11px] font-bold uppercase ${TONE[a.status]}`}>{a.status}</span>
                </div>
              </div>
              <p className="mt-3 text-[13px] text-slate-600">{a.doneBefore === 'yes' ? `Done before: ${a.pastRole || 'member'} at ${a.pastOrg} (${month(a.pastFrom)} – ${a.pastTo ? month(a.pastTo) : 'present'})` : 'No past ambassador experience'}</p>
              <p className="mt-1 text-[12px] text-slate-400">Applied {when(a.createdAt)}</p>
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[120] flex items-start sm:items-center justify-center p-3 sm:p-6 bg-slate-900/40 overflow-y-auto" onClick={() => setOpen(null)}>
          <div className="w-full max-w-2xl bg-white rounded-2xl p-6 shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start gap-5">
              <button onClick={() => openUpload(open.photo)} className="shrink-0 text-left" title="Open the uploaded file">
                <Thumb data={open.photo} name={open.name} className="w-28 h-28 rounded-2xl" />
                <span className="mt-1 block text-[11px] font-semibold text-sky-700 underline">Open {isPdf(open.photo) ? 'PDF' : 'photo'}</span>
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-xl font-bold text-slate-800">{open.name}</p>
                <p className="text-sm text-slate-500">{[open.course, open.year].filter(Boolean).join(' · ')}</p>
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  <p className="flex items-center gap-1.5"><Mail className="w-4 h-4" /><a href={`mailto:${open.email}`} className="underline">{open.email}</a></p>
                  <p className="flex items-center gap-1.5"><Phone className="w-4 h-4" /><a href={`tel:${open.phone}`}>{open.phone}</a></p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{[open.city, open.state].filter(Boolean).join(', ')}</p>
                </div>
              </div>
              <button onClick={() => setOpen(null)} className="text-slate-400" aria-label="Close"><X className="w-5 h-5" /></button>
            </div>
            <div className="mt-5">
              <Row label="College / company" value={open.college} />
              <Row label="Date of birth" value={open.dob} />
              <Row label="Gender" value={open.gender} />
              <Row label="Done this before?" value={open.doneBefore === 'yes' ? 'Yes' : 'No'} />
              {open.doneBefore === 'yes' && <>
                <Row label="Organisation" value={open.pastOrg} />
                <Row label="Role" value={open.pastRole} />
                <Row label="Period" value={`${month(open.pastFrom)} – ${open.pastTo ? month(open.pastTo) : 'present'}`} />
                <Row label="What they did" value={open.pastWork} />
              </>}
              <Row label="Skills" value={open.skills} />
              {open.referLink && <div className="grid grid-cols-[150px_1fr] gap-2 py-1.5 border-b border-slate-100 text-sm"><span className="text-slate-500">Refer link (pasted)</span><a href={open.referLink} target="_blank" rel="noreferrer" className="text-emerald-800 underline break-all">{open.referLink}</a></div>}
              <Row label="Hours / week" value={open.hours} />
              <Row label="Why" value={open.why} />
              <Row label="Applied" value={when(open.createdAt)} />
            </div>
            <div className="mt-4 flex gap-3 text-sm">
              {open.linkedin && <a href={link(open.linkedin)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sky-700"><Linkedin className="w-4 h-4" />LinkedIn</a>}
              {open.github && <a href={link(open.github)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-700"><Github className="w-4 h-4" />GitHub</a>}
              {open.instagram && <a href={link(open.instagram)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-pink-700"><Instagram className="w-4 h-4" />Instagram</a>}
            </div>
            {open.status === 'approved' && open.referralCode ? (() => {
              const url = `${window.location.origin}${paths.refLink(open.referralCode)}`;
              return (
                <div className="mt-4 rounded-xl bg-emerald-50/60 border border-emerald-100 p-3">
                  <p className="flex items-center gap-1.5 text-[12px] font-bold text-slate-500"><Link2 className="w-4 h-4" />Refer link to send to this ambassador</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <a href={url} target="_blank" rel="noreferrer" className="flex-1 min-w-0 truncate text-sm text-emerald-800 underline">{url}</a>
                    <button onClick={() => navigator.clipboard?.writeText(url).then(() => notify?.('Refer link copied')).catch(() => {})} className="h-8 px-3 rounded-lg bg-white border border-slate-200 text-[12px] font-semibold inline-flex items-center gap-1"><Copy className="w-3.5 h-3.5" />Copy</button>
                  </div>
                  <p className="mt-1.5 text-[12px] text-slate-600">Copy it and send it to {open.name.split(' ')[0]} by email or WhatsApp.</p>
                </div>
              );
            })() : (
              <p className="mt-4 rounded-xl bg-slate-50 border border-slate-100 p-3 text-[12px] text-slate-600">No refer link yet. Click <b>Approved</b> below to create this ambassador's refer link, then copy it and send it to them.</p>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {STATUS.map(s => <button key={s} onClick={() => setStatus(open.id, s)} className={`h-9 px-4 rounded-xl text-[13px] font-semibold capitalize ${open.status === s ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>{s}</button>)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
