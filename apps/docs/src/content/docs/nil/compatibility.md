---
title: কম্প্যাটিবিলিটি — nilLang ও অন্য রানটাইম
description: ক্যানোনিক্যাল nilLang (Go), Rust runtime/nillang সাবসেট এবং alap-framework-এর তুলনা।
---

ইকোসিস্টেমে একাধিক NilLang রানটাইম আছে। **ক্যানোনিক্যাল** হলো Go বাস্তবায়ন
(`nilLang/`)। অন্যগুলো এর সাথে সামঞ্জস্য রক্ষার লক্ষ্য রাখে।

| বাস্তবায়ন | অবস্থান | পরিপক্বতা |
|---|---|---|
| **nilLang (Go)** — canonical | `nilLang/` | ভাষা-চুক্তির কর্তৃপক্ষ; evaluator, VM, AOT/LLVM ও বড় conformance suite |
| **Rust runtime** | `onuronOS/runtime/nillang/` | Native app DSL, JSON bytecode, event-driven UI VM; canonical language-এর subset |
| **alap-framework (Go)** | `alap-framework/` | Early-alpha UI framework; canonical runner-এর সঙ্গে সীমিত dual-run suite |

---

## ১. কেন ক্যানোনিক্যাল Go?

`nilLang` (Go) একমাত্র ভাষা-কনট্রাক্টের কর্তৃপক্ষ (`CORE_FREEZE.md`)। এর বড়
conformance suite evaluator, bytecode VM ও যেখানে সমর্থিত AOT/MIR engine মিলিয়ে
চালায়। ছোট cross-project contract আলাদা করে `shared-v1.json`-এ রাখা হয়েছে।

---

## ২. সাবসেট কি এবং কেন?

`onuronOS/runtime/nillang` একটি **ইচ্ছাকৃত app-runtime subset** — এটি `.nilax`
UI app, state ও event handler চালায়; সাধারণ standalone NilLang runner-এর
**drop-in replacement নয়**:

- ✅ arithmetic, boolean, string ও ternary expression-এর shared smoke coverage
- ✅ app handler-এর control flow, functions এবং bounded VM execution
- ❌ canonical standard library, error model, traits/enums/modules-এর পূর্ণ সামঞ্জস্য নেই
- ❌ full platform renderer/hardware চালায় না; rendering contract সফটওয়্যার/host boundary-তে

`shared-v1.json`-এর ৪টি expression Go NilLang, Rust runtime ও Alap canonical
runner-এ একই expected string দেয়। Fixture-এর SHA-256 তিন runner-এ pinned:
`d666fa8f42751fb933815bf0dd7e65ec2e570d0b6b9b9126194503a9d3d5252a`। এটি
শুধু এই চারটি semantics প্রমাণ করে; পূর্ণ ভাষা-সমতা দাবি করে না।

---

## ৩. alap-framework-এর সম্পর্ক

alap-framework-এর নিজস্ব UI compiler/VM আছে; core examples canonical runner-এ
dual-run হয়, আর `shared-v1.json` একই চারটি value contract চালায়। অন্য syntax,
UI behavior বা standard library-তে পূর্ণ parity প্রমাণিত নয়। বিস্তারিত:
[alap আর্কিটেকচার](/alap/architecture/)।

---

## ৪. সিনট্যাক্স পার্থক্য (উদাহরণ)

| বিষয় | Canonical (Go) | alap prototype |
|---|---|---|
| বাইন্ডিং | `let` (mutable), `const` (immutable) | `let`, `var` |
| ফাংশন | `fn add(a: Int, b: Int) -> Int` | `function add(a: i32, b: i32): i32` |
| প্রিন্ট | `puts` / `print` / `println` | `print` |
| UI | `component { state; render {...}; on ... {} }` | `component` + widget tree |

এই ডকুমেন্টেশন সাইট **canonical** সিনট্যাক্স শেখায় এবং পার্থক্য থাকলে তা
স্পষ্টভাবে আলাদা করে বলে।

---

## ৫. Conformance gate ও সীমাবদ্ধতা

- Go canonical-এর বিস্তৃত suite চালান `go test ./tests/conformance` দিয়ে।
- Alap shared suite: `go test ./tests -run '^TestSharedV1CanonicalConformance$'`।
- OnuronOS Rust shared suite: `cargo test -p nillang --test shared_v1_conformance`।
- shared fixture বদলালে তিন কপির hash ও তিন runner-এর expected output একসঙ্গে
  update করতে হবে।
- OnuronOS `.nilax` OS pipeline-এর root-privileged WSL gate `cargo test
  --workspace`-এ চলে। Nilos Emulator আলাদা, এখনো MockVM-কেন্দ্রিক; সেটির
  signed install/launch ফল বাস্তব NilLang execution বা OS parity-এর প্রমাণ নয়।
- কিছু canonical ফিচার (`try`/`catch`, generic traits, full effect checking)
  অসম্পূর্ণ।

রেফারেন্স: `nilLang/docs/spec/LANGUAGE_SPEC_CANONICAL.md`, `tests/crossruntime/crossruntime_test.go`।
