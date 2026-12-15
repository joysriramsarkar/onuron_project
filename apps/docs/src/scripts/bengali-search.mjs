// Bengali-aware text matching shared by the docs search page and the
// build-time indexer. Bengali is agglutinative and Pagefind has no Bengali
// stemmer, so we normalise the script and strip common suffixes ourselves.

/** Normalise Bengali (and mixed Latin) text for matching. */
export function normalizeBn(input) {
  let s = String(input ?? "").normalize("NFC").toLowerCase();
  // Zero-width joiners/non-joiners are invisible but break substring matches.
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, "");
  // Bengali nukta letters have precomposed and decomposed spellings.
  s = s
    .replace(/\u09DC/g, "\u09A1\u09BC") // ড়
    .replace(/\u09DD/g, "\u09A2\u09BC") // ঢ়
    .replace(/\u09DF/g, "\u09AF\u09BC"); // য়
  // Bengali digits and ASCII digits should find each other.
  s = s.replace(/[\u09E6-\u09EF]/g, (d) => String(d.codePointAt(0) - 0x09e6));
  // Keep letters, digits, combining marks (hasanta, vowel signs, nukta);
  // everything else separates words.
  s = s.replace(/[^\p{L}\p{N}\p{M}\u09BC]+/gu, " ");
  return s.replace(/\s+/g, " ").trim();
}

// Longest first: stripping "গুলো" before "টা" avoids leaving a dangling stem.
const SUFFIXES = [
  "য়ের",
  "গুলোর",
  "গুলির",
  "গুলো",
  "গুলি",
  "গুলা",
  "খানা",
  "খানি",
  "দের",
  "টার",
  "টির",
  "টা",
  "টি",
  "টো",
  "ের",
  "য়ে",
  "য়",
  "কে",
  "তে",
  "রা",
];
const SINGLE_SUFFIXES = ["ে", "র"];

/**
 * Candidate stems for a token: the token itself plus its form with one common
 * suffix removed. Matching any candidate keeps "বই" finding "বইয়ের" while
 * still preferring the exact form.
 */
export function stems(token) {
  const out = new Set([token]);
  let t = token;
  for (const suffix of SUFFIXES) {
    if (t.length > suffix.length + 1 && t.endsWith(suffix)) {
      t = t.slice(0, -suffix.length);
      out.add(t);
      break;
    }
  }
  for (const suffix of SINGLE_SUFFIXES) {
    if (t.length >= 5 && t.endsWith(suffix)) {
      out.add(t.slice(0, -1));
      break;
    }
  }
  return [...out].filter((s) => s.length >= 2);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Bengali spellings of common technical terms, mapped to the Latin form used
// throughout the docs. Extend freely: an entry only adds recall.
const TRANSLITERATIONS = new Map([
  ["সফটবাস", "softbus"], ["নিলবাস", "nilbus"], ["স্যান্ডবক্স", "sandbox"],
  ["ক্যাপাবিলিটি", "capability"], ["ক্যাপাবিলিটির", "capability"],
  ["নিলাং", "nilang"], ["নীলাং", "nilang"], ["নিল", "nil"], ["আলাপ", "alap"],
  ["এমুলেটর", "emulator"], ["রেজিস্ট্রি", "registry"], ["ডকুমেন্টেশন", "documentation"],
  ["কম্পাইলার", "compiler"], ["ইন্টারপ্রিটার", "interpreter"], ["কনকারেন্সি", "concurrency"],
  ["সিকিউরিটি", "security"], ["পারমিশন", "permission"], ["টোকেন", "token"],
  ["ফাইল", "file"], ["সেশন", "session"], ["ট্রান্সপোর্ট", "transport"],
  ["ভেরিফিকেশন", "verification"], ["ম্যানিফেস্ট", "manifest"], ["প্যাকেজ", "package"],
  ["সার্ভিস", "service"], ["রিকভারি", "recovery"], ["বুট", "boot"], ["কার্নেল", "kernel"],
  ["ড্রাইভার", "driver"], ["ইনপুট", "input"], ["আউটপুট", "output"], ["কন্ট্রোল", "control"],
  ["নেটওয়ার্ক", "network"], ["প্রোটোকল", "protocol"], ["ডেটাবেস", "database"],
  ["ইনডেক্স", "index"], ["পয়েন্টার", "pointer"], ["স্লাইস", "slice"],
  ["ব্রাউজার", "browser"], ["সার্ভার", "server"], ["ক্লায়েন্ট", "client"],
  ["টার্মিনাল", "terminal"], ["শেল", "shell"], ["উইন্ডো", "window"],
  ["বাটন", "button"], ["থিম", "theme"], ["হাইড্রেশন", "hydration"],
  ["কম্পোনেন্ট", "component"], ["রাউটিং", "routing"], ["স্টেট", "state"],
  ["টেস্ট", "test"], ["বাগ", "bug"], ["ফিক্স", "fix"], ["বিল্ড", "build"],
  ["রিলিজ", "release"], ["সিগনেচার", "signature"], ["এনক্রিপশন", "encryption"],
  ["স্টোরেজ", "storage"], ["মেমোরি", "memory"], ["প্রসেস", "process"],
  ["থ্রেড", "thread"], ["টাস্ক", "task"], ["স্কোপ", "scope"], ["ফিউচার", "future"],
  ["এরর", "error"], ["প্যানিক", "panic"], ["স্ট্যাক", "stack"], ["টাইপ", "type"],
  ["ভ্যালু", "value"], ["অবজেক্ট", "object"], ["ফাংশন", "function"],
  ["মডিউল", "module"], ["ইমপোর্ট", "import"], ["এক্সপোর্ট", "export"],
  ["সিনট্যাক্স", "syntax"], ["গ্রামার", "grammar"], ["বাইটকোড", "bytecode"],
  ["ভিএম", "vm"], ["জেসন", "json"], ["এপিআই", "api"], ["ইউআই", "ui"],
  ["ক্যামেরা", "camera"], ["অডিও", "audio"], ["জিপিইউ", "gpu"],
  ["প্রিন্টার", "printer"], ["ব্লুটুথ", "bluetooth"], ["স্ক্যানার", "scanner"],
]);

/** Latin spellings of a Bengali token, via the transliteration table. */
export function transliterations(token) {
  const out = new Set();
  for (const form of stems(token)) {
    const latin = TRANSLITERATIONS.get(form);
    if (latin) out.add(latin);
  }
  return [...out];
}

/** Whether a and b are within max Levenshtein edits (bounded, early exit). */
export function withinDistance(a, b, max) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

const VOCABULARY_CACHE = new WeakMap();

function vocabularyFor(index) {
  let vocab = VOCABULARY_CACHE.get(index);
  if (!vocab) {
    vocab = new Set();
    for (const entry of index) {
      const text = `${entry.heading ?? ""} ${entry.text ?? ""}`;
      for (const word of normalizeBn(text).split(" ")) {
        if (word.length >= 2) vocab.add(word);
      }
    }
    VOCABULARY_CACHE.set(index, vocab);
  }
  return vocab;
}

/**
 * Candidate spellings for one query token: the token, its suffix-stripped
 * forms, its Latin transliterations, and vocabulary words one edit away (two
 * for transliterated Latin). This is what makes `সফটবাস` find "SoftBus" and
 * `sandbx` find "sandbox".
 */
export function expandToken(token, vocabulary, max = 16) {
  const candidates = new Map(); // word -> cost
  const add = (word, cost) => {
    if (!word || word.length < 2) return;
    if (!candidates.has(word) || candidates.get(word) > cost) candidates.set(word, cost);
  };

  add(token, 0);
  for (const stem of stems(token)) add(stem, 1);
  const latin = transliterations(token);
  for (const word of latin) add(word, 1);

  for (const word of vocabulary) {
    if (word.length >= 4 && Math.abs(word.length - token.length) <= 1 && withinDistance(token, word, 1)) {
      add(word, 2);
    }
    for (const t of latin) {
      if (word.length >= 4 && Math.abs(word.length - t.length) <= 2 && withinDistance(t, word, 2)) {
        add(word, 3);
      }
    }
  }

  return [...candidates.entries()]
    .sort((a, b) => a[1] - b[1] || b[0].length - a[0].length)
    .slice(0, max)
    .map(([word]) => word);
}

/**
 * Score one index entry against query tokens. Returns 0 unless every token
 * matches. Heading hits weigh more than body hits, and a whole-word hit beats
 * a substring.
 */
export function scoreEntry(entry, tokens) {
  if (tokens.length === 0) return 0;
  const heading = entry.nHeading ?? normalizeBn(entry.heading ?? "");
  const text = entry.nText ?? normalizeBn(entry.text ?? "");
  let score = 0;
  for (const token of tokens) {
    const group = Array.isArray(token) ? token : [token];
    let best = 0;
    for (const candidate of group) {
      for (const stem of stems(candidate)) {
        if (heading.includes(stem)) {
          best = Math.max(best, 8);
        } else if (new RegExp(`(^|\\s)${escapeRegExp(stem)}(\\s|$)`).test(text)) {
          best = Math.max(best, 4);
        } else if (text.includes(stem)) {
          best = Math.max(best, 2);
        }
      }
    }
    if (best === 0) return 0;
    score += best;
  }
  return score;
}

/**
 * Search an index of `{url, page, heading, text}` entries. Entries may carry
 * cached `nHeading`/`nText`; otherwise they are normalised on the fly.
 */
export function search(index, query, limit = 25) {
  const q = normalizeBn(query);
  if (!q) return [];
  const rawTokens = q.split(" ").filter(Boolean);
  const vocabulary = vocabularyFor(index);
  const memo = new Map();
  const expand = (token) => {
    if (!memo.has(token)) memo.set(token, expandToken(token, vocabulary));
    return memo.get(token);
  };
  const groups = rawTokens.map(expand);
  const scored = [];
  for (const entry of index) {
    const score = scoreEntry(entry, groups);
    if (score > 0) {
      const phrase = normalizeBn(entry.text ?? "").includes(q) ? 4 : 0;
      scored.push({ entry, score: score + phrase });
    }
  }
  scored.sort(
    (a, b) => b.score - a.score || String(a.entry.url).localeCompare(String(b.entry.url))
  );
  // Several sections can match on the same page; show each page once, at its
  // best-scoring section.
  const seen = new Set();
  const out = [];
  for (const { entry } of scored) {
    if (seen.has(entry.url)) continue;
    seen.add(entry.url);
    out.push(entry);
    if (out.length >= limit) break;
  }
  return out;
}

/** Escape text before injecting it into HTML. */
export function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * A short, escaped excerpt around the first token match, with every matched
 * stem wrapped in <mark>.
 */
export function snippet(text, tokens, radius = 90) {
  const raw = String(text ?? "");
  const candidates = tokens.flatMap((t) => stems(t));
  const lower = raw.toLowerCase();
  let at = -1;
  let hit = "";
  for (const c of candidates) {
    const i = lower.indexOf(c);
    if (i >= 0 && (at === -1 || i < at)) {
      at = i;
      hit = c;
    }
  }
  if (at === -1) {
    const cut = raw.length > radius * 2 ? raw.slice(0, radius * 2) + "…" : raw;
    return escapeHtml(cut);
  }
  const start = Math.max(0, at - radius / 2);
  const end = Math.min(raw.length, at + hit.length + radius);
  const slice = (start > 0 ? "…" : "") + raw.slice(start, end) + (end < raw.length ? "…" : "");

  const pattern = candidates
    .filter((c) => c.length >= 2)
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  if (!pattern) return escapeHtml(slice);
  const parts = slice.split(new RegExp(`(${pattern})`, "gi"));
  return parts
    .map((part, i) => (i % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join("");
}
