// Draws a lesson that is stored as ordered blocks (section.blocks), so text, steps, tables, pictures and
// formulas appear in the same order as in the course book. Blocks are small arrays: [type, ...values].
import React from 'react';
import { Lightbulb, AlertTriangle, PencilLine } from 'lucide-react';

/** Width in pixels of the tall module pictures; a picture is a slice [top, height] of one of them. */
const STRIP_WIDTH = 997;

function Slice({ strip, top, height, caption, alt }) {
  const rest = strip.height - height;
  return (
    <figure className="m-0 rounded-2xl border border-slate-200 bg-white p-2 sm:p-3">
      <div className="overflow-x-auto thin-scroll">
        <div role="img" aria-label={alt} className="min-w-[520px] w-full"
          style={{ aspectRatio: `${STRIP_WIDTH} / ${height}`, backgroundImage: `url(${strip.src})`, backgroundSize: '100% auto', backgroundRepeat: 'no-repeat', backgroundPosition: `0 ${rest > 0 ? (top / rest) * 100 : 0}%` }} />
      </div>
      {caption && <figcaption className="px-1 pt-2 text-[13px] leading-5 text-slate-500">{caption}</figcaption>}
    </figure>
  );
}

const NOTE = {
  practice: { icon: PencilLine, box: 'border-emerald-200 bg-emerald-50/70' },
  mistake: { icon: AlertTriangle, box: 'border-amber-200 bg-amber-50/70' },
  other: { icon: Lightbulb, box: 'border-brand-900/[.08] bg-brand-50/70' }
};
const noteKind = (t) => (/^practice/i.test(t) ? 'practice' : /mistake|caution|watch out|avoid/i.test(t) ? 'mistake' : 'other');

function Block({ b, strip }) {
  const [type, x, y, z, w] = b;
  switch (type) {
    case 'h':
      return <h5 className="pt-2 text-[17px] font-semibold text-evergreen">{x}</h5>;
    case 'p':
      return <p className="text-[15px] leading-7 text-slate-600">{y ? <><strong className="text-slate-800">{y}</strong>{x.slice(y.length)}</> : x}</p>;
    case 'ref':
      return <p className="text-[13px] text-slate-500">Reference: {x}</p>;
    case 'steps':
      return (
        <ol className="space-y-2.5 m-0 p-0 list-none">
          {x.map(([lead, text], i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-7 text-slate-600">
              <span className="mt-0.5 w-6 h-6 rounded-full bg-brand-900 text-white text-xs font-bold flex items-center justify-center shrink-0">{(y || 1) + i}</span>
              <span className="min-w-0 break-words">{lead && <strong className="text-slate-800">{lead} </strong>}{text}</span>
            </li>
          ))}
        </ol>
      );
    case 'table':
      return (
        <div>
          <div className="overflow-x-auto thin-scroll rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-brand-900 text-white"><tr>{x.map((h, k) => <th key={k} className="px-3 py-2 text-left font-semibold">{h}</th>)}</tr></thead>
              <tbody>{y.map((r, k) => <tr key={k} className="odd:bg-white even:bg-slate-50">{r.map((c, j) => <td key={j} className="px-3 py-2 text-slate-600 border-t border-slate-100">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {z && <p className="px-1 pt-1.5 text-[13px] leading-5 text-slate-500">{z}</p>}
        </div>
      );
    case 'ul':
      return (
        <ul className="space-y-1.5 m-0 pl-5 list-disc marker:text-brand-900/50 text-[15px] leading-7 text-slate-600">
          {x.map((t, i) => <li key={i}>{t}</li>)}
        </ul>
      );
    case 'facts': // label and text pairs, such as Before / After
      return (
        <dl className="m-0 rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden">
          {x.map(([k, v], i) => (
            <div key={i} className="grid sm:grid-cols-[180px_1fr] gap-x-4 gap-y-0.5 px-4 py-3 odd:bg-white even:bg-slate-50">
              <dt className="font-semibold text-slate-800 text-sm">{k}</dt>
              <dd className="m-0 min-w-0 break-words text-[15px] leading-relaxed text-slate-600">{v}</dd>
            </div>
          ))}
        </dl>
      );
    case 'fig':
      return strip ? <Slice strip={strip} top={x} height={y} caption={z} alt={w} /> : null;
    case 'formula':
      return (
        <div className="rounded-xl border border-brand-900/10 bg-cream/70 px-4 py-3">
          <code className="block font-mono text-[14px] font-semibold text-brand-900 break-words whitespace-pre-wrap">{x}</code>
          {y && <p className="mt-1 text-[14px] text-slate-600">{y}</p>}
        </div>
      );
    case 'code':
      return (
        <div>
          <pre className="rounded-xl bg-[#0B2A23] text-[#E9F3EE] px-4 py-3 font-mono text-[13px] leading-6 overflow-x-auto thin-scroll m-0">{x}</pre>
          {z && <p className="px-1 pt-1.5 text-[13px] leading-5 text-slate-500">{z}</p>}
        </div>
      );
    case 'note': {
      const kind = NOTE[noteKind(x)];
      return (
        <div className={`flex gap-3 rounded-2xl border px-4 py-3.5 ${kind.box}`}>
          <kind.icon className="w-5 h-5 mt-0.5 shrink-0 text-evergreen" />
          <div className="min-w-0"><p className="font-semibold text-evergreen">{x}</p><p className="mt-0.5 text-[15px] leading-relaxed text-charcoal/80">{y}</p></div>
        </div>
      );
    }
    case 'qa':
      return <div><p className="font-semibold text-slate-800 text-[15px]">{x}</p><p className="mt-0.5 text-[15px] leading-7 text-slate-600">{y}</p></div>;
    default:
      return null;
  }
}

export default function LessonBlocks({ blocks, strip }) {
  return <div className="space-y-4">{blocks.map((b, i) => <Block key={i} b={b} strip={strip} />)}</div>;
}
