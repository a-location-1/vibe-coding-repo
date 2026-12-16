#!/usr/bin/env node
// Dev-only validator for the theatre data embedded in theater-architecture.html.
// Usage: node check_data.mjs [--complete]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORDER = ['greek', 'roman', 'noh', 'elizabethan', 'proscenium', 'thrust', 'blackbox'];
const WITH_SECTION = new Set(['greek', 'noh', 'elizabethan', 'proscenium', 'blackbox']);
const CATEGORIES = new Set(['performance', 'audience', 'circulation', 'structure']);

const REQUIRED = {
  greek: {
    plan: ['theatron', 'orchestra', 'thymele', 'skene', 'proskenion', 'parodoi', 'diazoma', 'kerkides', 'stairways'],
    section: ['theatron', 'orchestra', 'skene', 'proskenion'],
  },
  roman: {
    plan: ['cavea', 'orchestra', 'pulpitum', 'scaenae frons', 'vomitoria', 'aditus', 'praecinctio', 'porticus'],
  },
  noh: {
    plan: ['honbutai', 'atoza', 'hashigakari', 'kagami-ita', 'agemaku', 'kirido-guchi', 'jiutai-za', 'three pines', 'pillars', 'shirasu', 'front seating'],
    section: ['honbutai', 'atoza', 'kagami-ita', 'pillars', 'roof', 'shirasu', 'kizahashi', 'front seating'],
  },
  elizabethan: {
    plan: ['yard', 'galleries', 'stage', 'tiring house', 'pillars', 'trap door', 'entrances'],
    section: ['yard', 'galleries', 'stage', 'heavens', 'tiring house', 'upper stage', 'discovery space', 'trap door'],
  },
  proscenium: {
    plan: ['foyer', 'stalls', 'boxes', 'circle', 'proscenium arch', 'apron', 'orchestra pit', 'stage', 'wings', 'backstage'],
    section: ['stalls', 'boxes', 'circle', 'proscenium arch', 'curtain', 'orchestra pit', 'stage', 'fly tower', 'grid'],
  },
  thrust: {
    plan: ['thrust stage', 'seating', 'vomitories', 'upstage wall', 'wings', 'backstage', 'control booth'],
  },
  blackbox: {
    plan: ['flexible seating', 'playing area', 'control booth', 'entrances'],
    section: ['flexible seating', 'playing area', 'lighting grid', 'catwalk', 'control booth'],
  },
};

export function loadData(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const m = html.match(/<script type="application\/json" id="theatre-data">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('theatre-data script tag not found');
  return JSON.parse(m[1]);
}

function parseViewBox(vb) {
  const [x, y, w, h] = String(vb).trim().split(/\s+/).map(Number);
  return { x, y, w, h };
}

function labelBox(part) {
  const w = part.name.length * 7, h = 14;
  return { x1: part.label.x - w / 2, x2: part.label.x + w / 2, y1: part.label.y - h / 2, y2: part.label.y + h / 2 };
}

function validateView(tid, vkey, view, problems, skipRequired) {
  const where = `${tid}/${vkey}`;
  const vb = parseViewBox(view.viewBox);
  const ids = new Set();
  const boxes = [];
  for (const p of view.parts || []) {
    const at = `${where}/${p.id ?? '?'}`;
    for (const f of ['id', 'name', 'desc', 'category', 'd', 'label']) {
      if (p[f] === undefined || p[f] === '') problems.push(`${at}: missing field ${f}`);
    }
    if (p.id !== undefined) {
      if (ids.has(p.id)) problems.push(`${at}: duplicate part id`);
      ids.add(p.id);
    }
    if (p.category !== undefined && !CATEGORIES.has(p.category)) problems.push(`${at}: bad category "${p.category}"`);
    if (typeof p.desc === 'string' && (p.desc.length < 15 || p.desc.length > 140 || !p.desc.endsWith('.'))) {
      problems.push(`${at}: desc must be 15-140 chars and end with a period`);
    }
    if (typeof p.d === 'string' && !p.d.startsWith('M')) problems.push(`${at}: path d must start with M`);
    if (p.label && typeof p.name === 'string') {
      const { x, y } = p.label;
      if (x < vb.x || x > vb.x + vb.w || y < vb.y || y > vb.y + vb.h) problems.push(`${at}: label outside viewBox`);
      boxes.push({ at, b: labelBox(p) });
    }
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].b, b = boxes[j].b;
      if (a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2) {
        problems.push(`${where}: labels overlap: ${boxes[i].at} and ${boxes[j].at}`);
      }
    }
  }
  if (!skipRequired) {
    const have = new Set((view.parts || []).map((p) => String(p.name).toLowerCase()));
    for (const req of REQUIRED[tid]?.[vkey] || []) {
      if (!have.has(req)) problems.push(`${where}: missing required part "${req}"`);
    }
  }
}

export function validate(theatres, { complete = false, skipRequired = false } = {}) {
  const problems = [];
  for (const t of theatres) {
    if (!ORDER.includes(t.id)) { problems.push(`unknown theatre id "${t.id}"`); continue; }
    if (!t.name || !t.caption) problems.push(`${t.id}: missing name or caption`);
    if (!t.views?.plan) problems.push(`${t.id}: missing plan view`);
    const wants = WITH_SECTION.has(t.id);
    if (wants && !t.views?.section) problems.push(`${t.id}: missing section view`);
    if (!wants && t.views?.section) problems.push(`${t.id}: must not have a section view`);
    for (const k of ['plan', 'section']) {
      if (t.views?.[k]) validateView(t.id, k, t.views[k], problems, skipRequired);
    }
  }
  if (complete) {
    const ids = theatres.map((t) => t.id);
    for (const id of ORDER) if (!ids.includes(id)) problems.push(`missing theatre ${id}`);
    const present = ids.filter((i) => ORDER.includes(i));
    if (present.join() !== ORDER.filter((i) => present.includes(i)).join()) problems.push('theatres are not in the required order');
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = path.join(path.dirname(fileURLToPath(import.meta.url)), 'theater-architecture.html');
  const problems = validate(loadData(html), { complete: process.argv.includes('--complete') });
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log('data OK');
}
