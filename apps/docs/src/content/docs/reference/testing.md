---
title: টেস্টিং ও CI
description: প্রতিটি প্রজেক্টের টেস্ট কীভাবে চালাবেন, কোনটি কী ঢাকে এবং কোনটি ঢাকে না।
---

অনুরণ ইকোসিস্টেমে একাধিক ভাষা ও বিল্ড সিস্টেম আছে, তাই প্রতিটি প্রজেক্টের
নিজস্ব টেস্ট কমান্ড। **নিয়ম:** সব টেস্ট পাস করা মানে "প্রমাণিত" নয় — নিচে
প্রতিটির আওতা সৎভাবে লেখা আছে।

---

## ১. এক নজরে

| প্রকল্প | কমান্ড | টুলচেইন |
|---|---|---|
| nilLang | `go test ./...` | Go (ওয়ার্কস্পেস) |
| alap-framework | `go test ./...` | Go (ওয়ার্কস্পেস) |
| nilos-emulator | `go test ./...` | Go (ওয়ার্কস্পেস) |
| NilBazaar | `go test ./...` + `nil run test/test_ecommerce.nil` | Go + nil |
| POS / Notes / Music | `go test ./...` | Go (ওয়ার্কস্পেস) |
| onuronOS | `cargo test --workspace` | Rust |
| onuron_project | `pnpm validate && pnpm contracts:check` | Node/pnpm |
| ডকুমেন্টেশন সাইট | `pnpm --filter @onuron/site-docs build` | Astro |

> সব Go কমান্ড সংশ্লিষ্ট **মডিউল ডিরেক্টরির ভেতর থেকে** চালান। ওয়ার্কস্পেস
> রুটে `go test ./...` চালালে `go.work` ত্রুটি দেবে — কারণ দেখুন
> [সমস্যা সমাধান](/start-here/troubleshooting/)।

---

## ২. Go প্রকল্পসমূহ

### nilLang (canonical)

```bash
cd nilLang
go test ./...
go test -race ./pkg/... ./runtime/...   # race-prone প্যাকেজগুলো
```

কী ঢাকে: কম্পাইলার, টাইপ চেকার, দুই Go ইঞ্জিন (tree-walking evaluator ও VM),
স্ট্যান্ডার্ড লাইব্রেরি, `pkg/` (softbus, registry, nilui, alap/data), `runtime/`।

কী ঢাকে না: Rust `runtime/nillang` subset ও Alap-এর সাথে ক্রস-ইঞ্জিন তুলনা;
`try`/`catch`, generic trait, পূর্ণ effect checking এখনো অসম্পূর্ণ।

### alap-framework

```bash
cd alap-framework
go test ./...
go test ./tests/ -run TestIndexAssignment -v   # একটি নির্দিষ্ট ইন্টিগ্রেশন টেস্ট
```

`tests/integration_test.go` লেক্সার → পার্সার → টাইপ চেকার → কোডজেন → VM
পুরো পাইপলাইন চালায়। নতুন ভাষা-ফিচারের জন্য সেখানে টেস্ট যোগ করুন।

### nilos-emulator

```bash
cd nilos-emulator
go test ./...
go test ./internal/api/ -count=1 -v   # API টেস্ট ধীর (আসল HTTP সার্ভার)
go test ./internal/lsp/ -run WordAt -v
```

### ছোট অ্যাপ্লিকেশন

```bash
cd pos-app-nilLang    && go test ./...
cd notes-app-nilLang  && go test ./...
cd music-streaming-nilLang/native-spotify && go test ./...
```

`music-streaming-nilLang`-এর রুটে কোনো `go.mod` নেই; শুধু `native-spotify` ও
`ototest` সাবমডিউল ওয়ার্কস্পেসে যোগ করা।

### NilBazaar

```bash
cd nilbazar
go test ./...                          # Go সার্ভার, চেকআউট ভ্যালিডেশন, XSS helper
nil run test/test_ecommerce.nil        # NilLang ডোমেইন ইন্টিগ্রেশন টেস্ট
```

`nil` কমান্ড ইনস্টল না থাকলে [সমস্যা সমাধান](/start-here/troubleshooting/) দেখুন।
NilLang টেস্ট ফেল করলে এখন নন-জিরো এক্সিট করে।

---

## ৩. onuronOS (Rust)

```bash
cd onuronOS
source "$HOME/.cargo/env"
cargo test --workspace
```

আনপ্রিভিলেজড কন্টেইনারে sandbox টেস্ট (`unshare`) EPERM দেবে; ডকুমেন্টেড
ডেভ fallback:

```bash
CI=true cargo test --workspace
# অথবা
NILRT_ALLOW_INSECURE_DEV=1 cargo test --workspace
```

কী ঢাকে: nilinit, NilHAL, nilshell, nilrt স্যান্ডবক্স/সিকিউরিটি, softbus, service
protocol, update/payload, store ইত্যাদি।

কী ঢাকে না: আসল ফোনে বুট, হেলমেট/DRM প্যানেল, GPU/অডিও/ক্যামেরা ব্যাকএন্ড,
SELinux policy-র বাইরে confined app payload, Android userspace।

একক ক্রেট দ্রুত চালাতে:

```bash
cargo test -p telephonyd
cargo check -p nilbus
```

---

## ৪. onuron_project (TypeScript/Astro)

```bash
cd onuron_project
pnpm install
pnpm validate            # store registry ম্যানিফেস্ট
pnpm contracts:check     # NilLang contract mirror ড্রিফট
pnpm lint                # validate + store-schema lint
pnpm build               # turbo: সব অ্যাপ
pnpm --filter @onuron/site-docs build   # শুধু ডকুমেন্টেশন সাইট
```

ডকুমেন্টেশন সাইট লোকালে:

```bash
pnpm --filter @onuron/site-docs dev   # http://localhost:4326
```

---

## ৫. ওয়ার্কস্পেস-ব্যাপী ধোঁয়া পরীক্ষা

একটি পরিবর্তনের পর দ্রুত হেলথ চেক:

```bash
# Go
for m in nilLang alap-framework nilos-emulator nilbazar pos-app-nilLang notes-app-nilLang; do
  (cd "$m" && go test ./...) || echo "FAILED: $m"
done

# Rust
(cd onuronOS && CI=true cargo test --workspace)

# Node
(cd onuron_project && pnpm validate && pnpm --filter @onuron/site-docs build)
```

Go মডিউলগুলো একসাথে চালাতে ওয়ার্কস্পেস রুট থেকে `go test ./nilLang/... ./alap-framework/...`
মতো প্যাটার্নও ব্যবহার করা যায়, তবে প্রতি-মডিউল কমান্ডই বেশি পরিষ্কার।

---

## ৬. CI কী চালায়

- **Go:** মডিউলভিত্তিক `go test ./...`; race-প্রবণ প্যাকেজে `-race`।
- **Rust:** `CI=true cargo test --workspace` (sandbox dev fallback সহ), নির্দিষ্ট QEMU-ভিত্তিক হ্যারনেস আলাদা।
- **Store/contracts:** `pnpm validate`, `pnpm contracts:check`।
- **Docs:** Astro build (লিঙ্ক ভাঙলে বিল্ড ফেল করে)।
- **QEMU হ্যারনেস:** onuronOS-এর `build/` স্ক্রিপ্ট (soak, recovery, SELinux) — আলাদা, দীর্ঘ-চলমান কাজ।

---

## ৭. পরীক্ষা লিখলে যা মানতে হবে

1. **সত্যিকারের আউটপুট যাচাই করুন**, শুধু "panic হয়নি" নয়।
2. **নিরাপত্তা ফিক্সের জন্য রিগ্রেশন টেস্ট** দিন — যেমন `a[0] = 5` এখন সত্যিই স্টোর হয়।
3. **এলোমেলো/সময়-নির্ভর টেস্ট নয়**; সময় থাকলে `-count=1` দিয়ে ক্যাশ এড়িয়ে ফ্লেক ধরুন।
4. **`|| true` দিয়ে টেস্ট লুকাবেন না।**
