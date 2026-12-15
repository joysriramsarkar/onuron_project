---
title: ক্যাপাবিলিটি ও ইফেক্ট সিস্টেম
description: nilLang-এর compile-time capability declaration, runtime gate এবং operational effect ট্র্যাকিং।
---

nilLang নিরাপত্তা ও side-effect গ্যারান্টিকে সরাসরি কম্পাইলার/টাইপ চেকিংয়ে ঢুকিয়ে
দেয়। দুটি সম্পর্কিত ব্যবস্থা: **Capability** (কোন সম্পদ ব্যবহার করা যাবে) এবং
**Effect** (কোন প্রকার observable প্রভাব ফেলা যাবে)।

---

## ১. Capability declaration

অ্যাপের `nil.json`-এ দাবি করা হয় কোন capability লাগবে:

```json
{
  "name": "vision-app",
  "capabilities": ["camera", "gpu", "network"]
}
```

নাম case-insensitive; `-`, `_` ও স্পেস ম্যাচিংয়ের আগে বাদ যায়, তাই
`Camera`, `camera` ও `CAM-ERA` সমান। `gps` একটি alias → `location`।

### ভাষা যে capability-গুলো চেনে

**Canonical (requirement table-এ ব্যবহৃত):**

| শ্রেণি | নাম |
|---|---|
| ভাষা | `core`, `ui`, `async` |
| I/O | `stdout`, `stderr`, `stdin` |
| সিস্টেম | `clock`, `environment`, `filesystem`, `process`, `network`, `database`, `crypto`, `random` |
| ডিভাইস | `clipboard`, `device`, `sensors`, `camera`, `location`, `notifications` |

**স্বীকৃত কিন্তু বর্তমানে কোনো builtin-এর প্রয়োজন হয় না:** `gpu`, `audio`,
`printer`, `scanner`, `bluetooth`, `ai`। এগুলো গ্রান্ট হিসেবে রেকর্ড হয়, কিন্তু
এখন কোনো অপারেশন এদের দাবি করে না।

> `filesystem.read`-এর মতো সূক্ষ্ম sub-capability **পরিকল্পিত**, বাস্তবায়িত নয়।
> অনুরোধ করলে সেটি অজানা নাম হিসেবে প্রত্যাখ্যাত হবে — `filesystem` (সম্পূর্ণ
> read+write) চান।

---

## ২. ভেরিফিকেশনের স্তর

তিনটি বাস্তব স্তর আছে (একটি চতুর্থ, compile-time diagnostic, এখনো নেই):

1. **Capability requirement table** (`compiler/capability/manifest.go`) — প্রতিটি
   builtin ও `std.*` অপারেশন কী দাবি করে তার স্পষ্ট তালিকা।
2. **Compile-time instrumentation** — একটি gated অপারেশনে সরাসরি named call থাকলে
   কম্পাইলার `OpNativeCall` তৈরি করে; pure builtin সাধারণ `OpCall`-এ থাকে।
3. **Runtime gate** — VM প্রতিটি gated dispatch-এর আগে `CapabilityChecker`
   জিজ্ঞাসা করে এবং কী দরকার (অপারেশন, প্রয়োজন, বর্তমানে ধারণকৃত) তা নামসহ
   জানিয়ে একটি typed `*DeniedError` ফেরায়। evaluator পথে একটি রক্ষণশীল
   (conservative) refusal scan-ও আছে (`nil run`)।

প্রত্যাশিত কিন্তু **অনুপস্থিত**:

- `requires` clause ও `error[E0201]: CapabilityViolation` compile-time ডায়াগনস্টিক
  গ্রামার/টাইপ চেকারে নেই। ম্যানিফেস্টে capability না থাকলে কম্পাইলেশন থামে না;
  প্রথম gated কলে runtime-এ প্রত্যাখ্যান হয়।

```text
# বাস্তবে যা ঘটে (compile-time নয়):
*DeniedError{ operation: "camera.capture", required: ["camera"], held: [] }
```

---

## ৩. Runtime `DeniedError`

একটি gated dispatch-এ ম্যানিফেস্ট/গ্রান্ট না মিললে:
```
*DeniedError{
  operation: "camera.capture",
  required:  ["Camera"],
  held:      [],
}
```
এটি host crash নয় — একটি structured runtime error, যা অ্যাপ হ্যান্ডল করতে পারে
([এরর মডেল](/nil/error-handling/))।

---

## ৪. Operational effect (closed set)

প্রতিটি ফাংশনের একটি effect signature থাকে:

| Effect | অর্থ |
|---|---|
| `pure` | গাণিতিকভাবে পিওর; local stack computation, immutable read |
| `read` | global/module/component state পড়া |
| `write` | shared/component state মিউটেশন |
| `io` | stdin/stdout, logging, console |
| `network` | socket/HTTP |
| `spawn` | async task/thread/actor spawn |
| `unsafe` | low-level FFI / raw pointer |

Cardinal invariant: একটি ফাংশন তার signature-এ ডিক্লেয়ার না করা কোনো
operational effect দেখাতে পারে না।

`pure` ও `unsafe` ফাংশন মডিফায়ার হিসেবে লেখা হয়:

```nil
pure fn add(a: Int, b: Int) -> Int {
    return a + b;
}
```

---

## ৫. বর্তমান অবস্থা (সৎভাবে)

- capability declaration parsing/validation, requirement table, compile-time
  instrumentation এবং VM runtime gate **বাস্তবায়িত**।
- পূর্ণ effect checking (সব পথে effect signature inference/enforcement) এখনো
  **planned**। `pure` context-এর enforcement আংশিক (VM `checkBuiltinCall`)।
- দুটি capability ভকাবুলারি রয়েছে: `compiler/capability` (lowercase inline) ও
  `pkg/capability` (PascalCase); nilLang build উভয়ই গ্রহণ করে।
- indirect call গেটেড নয়: `let f = writeFile; f("a", "b")` compile-time-এ চেনা যায় না।

রেফারেন্স: `nilLang/docs/spec/CAPABILITIES.md` ও `EFFECTS.md`।
