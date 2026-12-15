import assert from "node:assert/strict";
import test from "node:test";

import {
  escapeHtml,
  expandToken,
  normalizeBn,
  scoreEntry,
  search,
  snippet,
  stems,
  transliterations,
} from "../src/scripts/bengali-search.mjs";

test("normalizeBn folds invisible characters, nukta and digits", () => {
  assert.equal(normalizeBn("ক্\u200dষ"), "ক্ষ");
  assert.equal(normalizeBn("১২৩"), "123");
  assert.equal(normalizeBn("ড়"), normalizeBn("ড\u09BC"));
  assert.equal(normalizeBn("Hello, WORLD!"), "hello world");
  assert.equal(normalizeBn("  এক   দুই  "), "এক দুই");
});

test("stems strips common Bengali suffixes", () => {
  assert.ok(stems("বইয়ের").includes("বই"));
  assert.ok(stems("ছেলেগুলো").includes("ছেলে"));
  assert.ok(stems("মানুষের").includes("মানুষ"));
  assert.ok(stems("বাংলার").includes("বাংলা"));
});

test("scoreEntry requires every token", () => {
  const entry = { heading: "স্যান্ডবক্স", text: "নিরাপত্তা স্তর" };
  assert.ok(scoreEntry(entry, ["স্যান্ডবক্স"]) > 0);
  assert.equal(scoreEntry(entry, ["স্যান্ডবক্স", "কম্পাইলার"]), 0);
});

test("search prefers heading matches and tolerates suffixes", () => {
  const index = [
    { url: "/a/", page: "A", heading: "স্যান্ডবক্স", text: "নিরাপত্তা স্তর" },
    { url: "/b/", page: "B", heading: "অন্য", text: "স্যান্ডবক্স নিয়ে আলোচনা" },
  ];
  assert.equal(search(index, "স্যান্ডবক্স")[0].url, "/a/");
  // Query with a different suffix still finds the page.
  assert.equal(search(index, "স্যান্ডবক্সের")[0].url, "/a/");
  assert.deepEqual(search(index, "কম্পাইলার"), []);
});

test("snippet escapes HTML but highlights matches", () => {
  const out = snippet("danger <script>alert(1)</script> স্যান্ডবক্স", ["স্যান্ডবক্স"]);
  assert.ok(!out.includes("<script>"));
  assert.ok(out.includes("<mark>স্যান্ডবক্স</mark>"));
  assert.ok(out.includes("&lt;script&gt;"));
});

test("escapeHtml escapes the five dangerous characters", () => {
  assert.equal(escapeHtml(`<>&"'`), "&lt;&gt;&amp;&quot;&#39;");
});

test("transliteration maps Bengali spellings to Latin terms", () => {
  assert.ok(transliterations("সফটবাস").includes("softbus"));
  assert.ok(transliterations("সফটবাসের").includes("softbus"));
  assert.ok(transliterations("ক্যাপাবিলিটি").includes("capability"));
});

test("expandToken adds transliterations and near-miss spellings", () => {
  const vocab = new Set(["softbus", "sandbox", "nilbus"]);
  assert.ok(expandToken("সফটবাস", vocab).includes("softbus"));
  assert.ok(expandToken("sandbx", vocab).includes("sandbox"));
});

test("search finds an English term from a Bengali query", () => {
  const index = [{ url: "/s/", page: "S", heading: "SoftBus", text: "peer discovery" }];
  assert.equal(search(index, "সফটবাস")[0]?.url, "/s/");
});

test("search collapses multiple matching sections of one page", () => {
  const index = [
    { url: "/same/", page: "Same", heading: "এক", text: "স্যান্ডবক্স" },
    { url: "/same/", page: "Same", heading: "দুই", text: "স্যান্ডবক্স আবার" },
    { url: "/other/", page: "Other", heading: "তিন", text: "স্যান্ডবক্স" },
  ];
  const hits = search(index, "স্যান্ডবক্স");
  assert.equal(hits.length, 2);
  assert.deepEqual(hits.map((h) => h.url).sort(), ["/other/", "/same/"]);
});
