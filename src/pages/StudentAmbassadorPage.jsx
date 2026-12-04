import React, { useRef, useState } from 'react';
import { Megaphone, Upload, FileText, CheckCircle2, Loader2, X } from 'lucide-react';
import { PageTop, Reveal } from '../components/ui';
import { paths } from '../router';
import { api } from '../services/api';

const EMPTY = {
  name: '', email: '', phone: '', dob: '', gender: '', college: '', course: '', year: '', city: '', state: '',
  linkedin: '', github: '', instagram: '', doneBefore: 'no', pastOrg: '', pastRole: '', pastFrom: '', pastTo: '', pastWork: '',
  skills: '', why: '', hours: '', photo: '', photoName: ''
};

const MAX_PDF = 1024 * 1024; // 1 MB
const MAX_IMAGE = 10 * 1024 * 1024;

// Reads the uploaded file: photos (JPG/PNG) are resized to at most 1200px so they stay small;
// PDFs are kept as they are (up to 1 MB).
function readUpload(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('Choose a file.'));
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (isPdf) {
      if (file.size > MAX_PDF) return reject(new Error('The PDF must be 1 MB or smaller.'));
      const r = new FileReader();
      r.onload = () => resolve({ data: String(r.result).replace(/^data:[^;]*;/, 'data:application/pdf;'), name: file.name });
      r.onerror = () => reject(new Error('That file could not be read.'));
      r.readAsDataURL(file);
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Upload a JPG, PNG or PDF file.'));
    if (file.size > MAX_IMAGE) return reject(new Error('The photo must be under 10 MB.'));
    const img = new Image();
    img.onload = () => {
      const sc = Math.min(1, 1200 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve({ data: c.toDataURL('image/jpeg', 0.85), name: file.name });
    };
    img.onerror = () => reject(new Error('That file could not be read as an image.'));
    img.src = URL.createObjectURL(file);
  });
}

function Field({ label, req, error, wide, children }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="text-xs font-semibold text-slate-600">{label}{req && <span className="text-rose-600"> *</span>}</span>
      <span className="mt-1.5 block">{children}</span>
      {error && <span className="mt-1 block text-[12px] text-rose-600">{error}</span>}
    </label>
  );
}

function Section({ title, children }) {
  return (
    <div className="pt-6 first:pt-0">
      <p className="font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-sage">{title}</p>
      <div className="mt-3 grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

export default function StudentAmbassadorPage({ navigate }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState('');
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const text = (k, props = {}) => <input className="input" value={form[k]} onChange={set(k)} {...props} />;

  const pickFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    try { const up = await readUpload(file); setForm(f => ({ ...f, photo: up.data, photoName: up.name })); setErrors(er => ({ ...er, photo: undefined })); }
    catch (err) { setErrors(er => ({ ...er, photo: err.message })); }
  };
  const isPdf = form.photo.startsWith('data:application/pdf');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMessage('');
    try {
      await api.applyAmbassador(form);
      setDone(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(err.data?.errors || {});
      setMessage(err.data?.message || err.message || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageTop title="Student Ambassador" crumb="Student Ambassador" onHome={() => navigate(paths.home())} />
      <section className="bg-ivory">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <Reveal className="text-center">
            <Megaphone className="w-10 h-10 mx-auto text-sage" />
            <h2 className="edu-title mt-3 text-3xl sm:text-[38px] leading-tight">Become a Student Ambassador</h2>
            <p className="mt-3 text-charcoal/70 leading-relaxed">Represent your college and help classmates start learning with CodeLekho. Fill in your full details, tell us about any similar work you have done before, and upload your photo.</p>
          </Reveal>

          {done ? (
            <div className="mt-10 bg-white rounded-2xl border border-brand-900/10 p-8 text-center">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
              <p className="mt-3 text-xl font-bold text-evergreen">Application received</p>
              <p className="mt-2 text-charcoal/70">Thank you, {form.name.split(' ')[0]}. Our team will review your details and contact you at {form.email}.</p>
              <p className="mt-2 text-sm text-charcoal/60">Once your application is approved, our team will send you your personal refer link.</p>
              <button onClick={() => navigate(paths.home())} className="btn-primary font-display !rounded-md mt-6 px-6 py-3">Back to home</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-10 bg-white rounded-2xl border border-brand-900/10 p-6 sm:p-8 divide-y divide-brand-900/[0.06] [&>*]:pb-6">
              <Section title="Personal details">
                <Field label="Full name" req error={errors.name}>{text('name')}</Field>
                <Field label="Email" req error={errors.email}>{text('email', { type: 'email' })}</Field>
                <Field label="Phone (WhatsApp)" req error={errors.phone}>{text('phone', { type: 'tel' })}</Field>
                <Field label="Date of birth">{text('dob', { type: 'date' })}</Field>
                <Field label="Gender">
                  <select className="input" value={form.gender} onChange={set('gender')}><option value="">Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select>
                </Field>
                <Field label="City" req error={errors.city}>{text('city')}</Field>
                <Field label="State">{text('state')}</Field>
                <Field label="Upload your photo" req error={errors.photo} wide>
                  <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf" className="sr-only" onChange={pickFile} />
                  {form.photo ? (
                    <span className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                      {isPdf ? <FileText className="w-9 h-9 text-rose-600 shrink-0" /> : <img src={form.photo} alt="" className="w-10 h-10 rounded object-cover shrink-0" />}
                      <span className="min-w-0 flex-1 truncate text-sm text-charcoal">{form.photoName || (isPdf ? 'photo.pdf' : 'photo.jpg')}</span>
                      <button type="button" onClick={() => fileRef.current?.click()} className="text-sm font-semibold text-forest underline">Change photo</button>
                      <button type="button" onClick={() => setForm(f => ({ ...f, photo: '', photoName: '' }))} className="p-1 text-slate-400 hover:text-rose-600" aria-label="Remove file"><X className="w-4 h-4" /></button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => fileRef.current?.click()} className="group w-full flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-7 text-center transition hover:border-forest hover:bg-emerald-50/40">
                      <span className="w-11 h-11 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-forest group-hover:border-forest"><Upload className="w-5 h-5" /></span>
                      <span className="font-display text-[15px] font-semibold text-evergreen">Upload your photo</span>
                      <span className="text-[13px] text-charcoal/55">JPG, PNG or PDF · PDF up to 1 MB</span>
                    </button>
                  )}
                </Field>
              </Section>

              <Section title="College / work">
                <Field label="College or company" req error={errors.college} wide>{text('college')}</Field>
                <Field label="Course / branch">{text('course', { placeholder: 'e.g. B.Tech CSE' })}</Field>
                <Field label="Year of study">
                  <select className="input" value={form.year} onChange={set('year')}><option value="">Select</option><option>1st year</option><option>2nd year</option><option>3rd year</option><option>4th year</option><option>Graduated</option><option>Working</option></select>
                </Field>
              </Section>

              <Section title="Have you done this work before?">
                <Field label="Have you been an ambassador, club lead or done similar community work?" req wide>
                  <div className="flex gap-3">
                    {['yes', 'no'].map(v => (
                      <button type="button" key={v} onClick={() => setForm(f => ({ ...f, doneBefore: v }))} className={`h-10 px-5 rounded-lg border text-sm font-semibold ${form.doneBefore === v ? 'bg-forest text-white border-forest' : 'bg-white border-slate-200 text-charcoal'}`}>{v === 'yes' ? 'Yes' : 'No'}</button>
                    ))}
                  </div>
                </Field>
                {form.doneBefore === 'yes' && (
                  <>
                    <Field label="Organisation / program" req error={errors.pastOrg}>{text('pastOrg', { placeholder: 'e.g. college coding club' })}</Field>
                    <Field label="Your role">{text('pastRole', { placeholder: 'e.g. Campus Lead' })}</Field>
                    <Field label="From" req>{text('pastFrom', { type: 'month' })}</Field>
                    <Field label="To (leave empty if ongoing)">{text('pastTo', { type: 'month' })}</Field>
                    <Field label="What did you do there?" req wide><textarea rows={4} className="input resize-y" value={form.pastWork} onChange={set('pastWork')} placeholder="Events you ran, people you reached, results" /></Field>
                  </>
                )}
              </Section>

              <Section title="Profiles & motivation">
                <Field label="LinkedIn">{text('linkedin', { placeholder: 'https://linkedin.com/in/…' })}</Field>
                <Field label="GitHub / portfolio">{text('github')}</Field>
                <Field label="Instagram">{text('instagram')}</Field>
                <Field label="Hours per week you can give">{text('hours', { placeholder: 'e.g. 5' })}</Field>
                <Field label="Skills" wide>{text('skills', { placeholder: 'e.g. public speaking, Python, social media' })}</Field>
                <Field label="Why do you want to be an ambassador?" req error={errors.why} wide><textarea rows={4} className="input resize-y" value={form.why} onChange={set('why')} /></Field>
              </Section>

              <div className="!pb-0 pt-6">
                {message && <p className="mb-3 text-sm text-rose-600">{message}</p>}
                <button type="submit" disabled={busy} className="btn-primary font-display !rounded-md w-full sm:w-auto px-8 py-3.5 inline-flex items-center justify-center gap-2 disabled:opacity-60">
                  {busy && <Loader2 className="w-4 h-4 animate-spin" />}Submit application
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
