import { formatDate } from '@/lib/dates';
import { TIME_ZONE } from '@/lib/source';
import type { Item, Section } from '@/lib/types';

function isSafeUrl(value: string): boolean {
  return /^(https?:|mailto:|tel:|\/)/i.test(value);
}

export function FieldList({ item, section }: { item: Item; section: Section }) {
  // Editorial switches are not shown to visitors.
  const rows = Object.entries(section.fields).filter(([key]) => item.fields[key] && !['consent', 'recommended', 'cta_label'].includes(key));
  if (!rows.length) return null;
  return (
    <dl className="fields">
      {rows.map(([key, def]) => {
        const v = item.fields[key];
        let out: React.ReactNode = v;
        if (def.type === 'date' || def.type === 'datetime') out = formatDate(v, TIME_ZONE);
        else if ((def.type === 'url' || def.type === 'attachment') && isSafeUrl(v)) out = <a href={v}>{def.type === 'attachment' ? 'Download' : 'Open link'}</a>;
        else if (def.type === 'email') out = <a href={`mailto:${v}`}>{v}</a>;
        else if (def.type === 'tel') out = <a href={`tel:${v.replace(/[^\d+]/g, '')}`}>{v}</a>;
        else if (def.type === 'checkbox') out = v === '1' || v === 'true' ? 'Yes' : 'No';
        return (
          <div key={key}>
            <dt>{def.label}</dt>
            <dd>{out}</dd>
          </div>
        );
      })}
    </dl>
  );
}
