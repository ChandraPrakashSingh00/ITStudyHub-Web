// Reads the study content in scripts/content/ for the seed script.
//   resources/<CODE>/*.md   notes and practice papers (front matter: title, type, description, access?)
//   quizzes/<CODE>.json     [{ title, description, difficulty, durationMinutes, questions }]
//   interview/*.json        [{ question, answer, topic, difficulty, tags }]
//   blog/*.md               blog posts (front matter: title, tags)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CONTENT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'content');

const list = (dir, ext) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(ext))
        .sort()
        .map((f) => path.join(dir, f))
    : [];

// "---\nkey: value\n---\nbody" -> { meta, body }
export function parseFrontMatter(text, file) {
  const match = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing front matter`);
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: match[2].trim() };
}

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    throw new Error(`${file}: ${err.message}`);
  }
};

export function loadContent(dir = CONTENT_DIR) {
  const resources = [];
  const resourceRoot = path.join(dir, 'resources');
  for (const code of fs.existsSync(resourceRoot) ? fs.readdirSync(resourceRoot).sort() : []) {
    for (const file of list(path.join(resourceRoot, code), '.md')) {
      const { meta, body } = parseFrontMatter(fs.readFileSync(file, 'utf8'), file);
      if (!meta.title || !['notes', 'paper', 'tutorial'].includes(meta.type)) throw new Error(`${file}: needs title and type`);
      if (meta.access && !['free', 'pro', 'premium'].includes(meta.access)) throw new Error(`${file}: access must be free, pro or premium`);
      resources.push({ code, title: meta.title, type: meta.type, description: meta.description, access: meta.access, content: body });
    }
  }

  const quizzes = [];
  for (const file of list(path.join(dir, 'quizzes'), '.json')) {
    const code = path.basename(file, '.json');
    for (const quiz of readJson(file)) quizzes.push({ code, ...quiz });
  }

  const interview = list(path.join(dir, 'interview'), '.json').flatMap(readJson);

  const blog = list(path.join(dir, 'blog'), '.md').map((file) => {
    const { meta, body } = parseFrontMatter(fs.readFileSync(file, 'utf8'), file);
    const tags = (meta.tags ?? '')
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 5);
    return { title: meta.title, tags, excerpt: meta.excerpt, body };
  });

  return { resources, quizzes, interview, blog };
}
