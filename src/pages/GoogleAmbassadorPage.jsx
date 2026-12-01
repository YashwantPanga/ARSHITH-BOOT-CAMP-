import React, { useRef, useState } from 'react';
import { Megaphone, Camera, CheckCircle2, Loader2, Copy, Check, Link2 } from 'lucide-react';
import { PageTop, Reveal } from '../components/ui';
import { paths } from '../router';
import { api } from '../services/api';

const EMPTY = {
  name: '', email: '', phone: '', dob: '', gender: '', college: '', course: '', year: '', city: '', state: '',
  linkedin: '', github: '', instagram: '', doneBefore: 'no', pastOrg: '', pastRole: '', pastFrom: '', pastTo: '', pastWork: '',
  skills: '', referLink: '', why: '', hours: '', photo: ''
};

// Shrinks the chosen photo to at most 480px so it stays small when stored.
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Choose a JPG or PNG photo.'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('The photo must be under 8 MB.'));
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 480 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.85));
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

export default function GoogleAmbassadorPage({ navigate }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [refCode, setRefCode] = useState('');
  const [copied, setCopied] = useState(false);
  const referLink = refCode ? `${window.location.origin}${paths.refLink(refCode)}` : '';
  const copyLink = async () => { try { await navigator.clipboard.writeText(referLink); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ } };
  const [message, setMessage] = useState('');
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const text = (k, props = {}) => <input className="input" value={form[k]} onChange={set(k)} {...props} />;

  const pickPhoto = async (e) => {
    try { const photo = await readPhoto(e.target.files?.[0]); setForm(f => ({ ...f, photo })); setErrors(er => ({ ...er, photo: undefined })); }
    catch (err) { setErrors(er => ({ ...er, photo: err.message })); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMessage('');
    try {
      const r = await api.applyAmbassador(form);
      setRefCode(r.referralCode || '');
      setDone(true); window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(err.data?.errors || {});
      setMessage(err.data?.message || err.message || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageTop title="Google Ambassador" crumb="Google Ambassador" onHome={() => navigate(paths.home())} />
      <section className="bg-ivory">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <Reveal className="text-center">
            <Megaphone className="w-10 h-10 mx-auto text-sage" />
            <h2 className="edu-title mt-3 text-3xl sm:text-[38px] leading-tight">Become a Google Ambassador</h2>
            <p className="mt-3 text-charcoal/70 leading-relaxed">Represent your college and help classmates start learning with CodeLekho. Fill in your full details, tell us about any similar work you have done before, and add your photo.</p>
            <p className="mt-3 inline-flex flex-wrap justify-center gap-2 text-sm font-semibold"><span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800">You earn 15% commission</span><span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800">Students get 10% off</span></p>
          </Reveal>

          {done ? (
            <div className="mt-10 bg-white rounded-2xl border border-brand-900/10 p-8 text-center">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
              <p className="mt-3 text-xl font-bold text-evergreen">Application received</p>
              <p className="mt-2 text-charcoal/70">Thank you, {form.name.split(' ')[0]}. Our team will review your details and contact you at {form.email}.</p>
              {referLink && (
                <div className="mt-6 text-left rounded-xl bg-brand-50 border border-brand-900/10 p-4">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-evergreen"><Link2 className="w-4 h-4" />Your refer link</p>
                  <div className="mt-2 flex gap-2">
                    <input readOnly value={referLink} className="input flex-1 !text-sm" onFocus={e => e.target.select()} />
                    <button onClick={copyLink} className="btn-primary !rounded-md px-4 inline-flex items-center gap-1.5 text-sm">{copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copied ? 'Copied' : 'Copy'}</button>
                  </div>
                  <p className="mt-2 text-[12px] text-charcoal/60">Share it with friends. Code: <b>{refCode}</b></p>
                  <p className="mt-1 text-[12px] text-charcoal/70">Once your application is approved, you earn <b>15% commission</b> on every purchase made through this link, and students get <b>10% off</b>.</p>
                </div>
              )}
              <button onClick={() => navigate(paths.home())} className="btn-primary font-display !rounded-md mt-6 px-6 py-3">Back to home</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-10 bg-white rounded-2xl border border-brand-900/10 p-6 sm:p-8 divide-y divide-brand-900/[0.06] [&>*]:pb-6">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <button type="button" onClick={() => fileRef.current?.click()} className="relative w-28 h-28 rounded-full overflow-hidden bg-brand-50 border-2 border-dashed border-sage/50 flex items-center justify-center shrink-0">
                  {form.photo ? <img src={form.photo} alt="Your photo" className="w-full h-full object-cover" /> : <Camera className="w-8 h-8 text-sage" />}
                </button>
                <div className="text-center sm:text-left">
                  <p className="font-semibold text-evergreen">Your photo <span className="text-rose-600">*</span></p>
                  <p className="text-sm text-charcoal/60">A clear, recent photo of your face (JPG or PNG).</p>
                  <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 text-sm font-semibold text-forest underline">{form.photo ? 'Change photo' : 'Upload photo'}</button>
                  {errors.photo && <p className="mt-1 text-[12px] text-rose-600">{errors.photo}</p>}
                </div>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pickPhoto} />
              </div>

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
                    <Field label="Organisation / program" req error={errors.pastOrg}>{text('pastOrg', { placeholder: 'e.g. Google Developer Student Club' })}</Field>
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
                <Field label="Refer link" error={errors.referLink} wide>{text('referLink', { type: 'url', placeholder: 'Paste the refer link here, e.g. https://codelekho.com/ref/RAVI482' })}</Field>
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
