import { describe, expect, it } from 'vitest';
import { address, lookup, matches, ranges, street, toLookup } from '@/lib/lookup';
import { arrange } from '@/lib/sources/common';
import { DemoSource } from '@/lib/sources/demo';
import { demoContent } from '@/lib/demofile';
import { sectionByPath } from '@/lib/sections';
import type { Item } from '@/lib/types';
import { readFileSync } from 'node:fs';

const item = (fields: Record<string, string>, title = 'x'): Item => ({ id: title, slug: title, section: 's', title, summary: '', bodyHtml: '', published: '', fields, terms: [] });

describe('address lookup', () => {
  it('normalizes streets and splits addresses like the CMS', () => {
    expect(street('North Main Street')).toBe('n main st');
    expect(street('N. Main St.')).toBe('n main st');
    expect(address('120 Elm Avenue, Riverton, OH 45000')).toEqual([120, 'elm ave']);
    expect(address('7B Oak Drive Apt 3')).toEqual([7, 'oak dr']);
    expect(address('Elm Avenue')).toBeNull();
  });

  it('matches number ranges and sides', () => {
    const r = ranges('Main Street 100-499 even\nElm Avenue\n\nOak Dr 1-99 odd');
    expect(r).toHaveLength(3);
    expect(matches(120, 'main st', r)).toBe(true);
    expect(matches(121, 'main st', r)).toBe(false);
    expect(matches(500, 'main st', r)).toBe(false);
    expect(matches(99999, 'elm ave', r)).toBe(true);
    expect(matches(6, 'oak dr', r)).toBe(false);
  });

  it('answers from zones and drops the street list', () => {
    const zones = [{ title: 'A', fields: { streets: 'Main St 1-99 odd', trash_day: 'Tuesday', district: '' } }];
    const hit = lookup('7 Main Street', zones);
    expect(hit).toEqual([{ zone: 'A', answers: { trash_day: { label: 'Trash pickup day', value: 'Tuesday' } } }]);
    expect(lookup('8 Main Street', zones)).toEqual([]);
  });

  it('keeps only well-formed CMS answers', () => {
    expect(toLookup({ results: [{ zone: 'A', answers: { x: { label: 'X', value: '1' }, bad: { label: 2 } } }, { nope: 1 }] })).toEqual([{ zone: 'A', answers: { x: { label: 'X', value: '1' } } }]);
    expect(toLookup(null)).toEqual([]);
  });

  it('works in the built-in demo and from the demo file', async () => {
    const demo = new DemoSource(new Date('2027-01-10T12:00:00Z'));
    expect((await demo.lookup('120 Main St'))[0].answers.trash_day.value).toBe('Tuesday');
    expect((await demo.lookup('7 River Road'))[0].answers.district.value).toBe('District 2');
    const file = demoContent(JSON.parse(readFileSync('demo/riverton.json', 'utf8')), new Date('2027-01-10T12:00:00Z'), 'UTC');
    expect(file.zones).toHaveLength(2);
    const fromFile = new DemoSource(new Date('2027-01-10T12:00:00Z'), 'UTC', file);
    expect((await fromFile.lookup('5 Elm Ave'))[0].answers.council_member.value).toBe('Council Member Jordan Lee');
    expect(file.items.get('road-closures')?.[0].title).toBe('Elm Avenue closed for water main work');
  });
});

describe('city sections', () => {
  const now = new Date('2027-01-10T12:00:00Z');
  it('lists only current road closures', () => {
    const list = arrange([item({ start: '2027-01-01T07:00', end: '2027-02-01T18:00' }, 'now'), item({ start: '2026-12-01T07:00', end: '2026-12-02T18:00' }, 'old')], sectionByPath('road-closures')!, { now }, 'UTC');
    expect(list.map((i) => i.title)).toEqual(['now']);
  });

  it('lists consultations that are still open', () => {
    const list = arrange([item({ closes: '2027-01-10' }, 'today'), item({ closes: '2027-01-09' }, 'closed'), item({ closes: '2027-03-01' }, 'later')], sectionByPath('get-involved')!, { now }, 'UTC');
    expect(list.map((i) => i.title)).toEqual(['today', 'later']);
  });
});
