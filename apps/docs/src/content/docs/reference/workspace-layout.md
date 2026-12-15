---
title: Workspace মানচিত্র
description: রিপোজিটরি ও মডিউলগুলোর অবস্থান, ভাষা, ভূমিকা এবং কোথায় কী খুঁজবেন।
---

এই ওয়ার্কস্পেসে একসাথে কয়েকটি স্বাধীন প্রজেক্ট আছে, যা একটি সাধারণ মূল
ডিরেক্টরির নিচে পাশাপাশি রাখা। প্রতিটি প্রকল্পের নিজের বিল্ড সিস্টেম আছে;
শুধু Go মডিউলগুলো একটি `go.work` ফাইল দিয়ে জোড়া।

---

## ১. শীর্ষ-স্তরের গঠন

```text
programming language/
├── go.work                     # Go মাল্টি-মডিউল ওয়ার্কস্পেস
├── go.work.sum
├── alap-framework/             # Go  — ডিক্লেয়ারেটিভ UI/ওয়েব ফ্রেমওয়ার্ক
├── nilLang/                    # Go  — canonical ভাষা: কম্পাইলার, VM, stdlib
├── nilbazar/                   # Go + NilLang — ফার্স্ট-পার্টি ইকমার্স অ্যাপ
├── nilos-emulator/             # Go  — অ্যাপ ডেভেলপমেন্ট এমুলেটর
├── pos-app-nilLang/            # Go  — POS রেফারেন্স অ্যাপ
├── notes-app-nilLang/          # Go  — Notes রেফারেন্স অ্যাপ
├── calculator-nilLang/         # Nil — শুধু Nil সোর্স, কোনো go.mod নেই
├── music-streaming-nilLang/
│   ├── native-spotify/         # Go  — ডেস্কটপ মিউজিক প্লেয়ার
│   └── ototest/                # Go  — টেস্ট সাবমডিউল
├── onuronOS/                   # Rust/C/Python — Linux-ভিত্তিক মোবাইল OS
├── onuron_project/             # TypeScript/Astro — স্টোর, ডকস, রেজিস্ট্রি
├── docs/                       # ইকোসিস্টেম-ব্যাপী নোট
└── .onuron-keys/               # লোকাল সাইনিং কী — কখনো কমিট করবেন না
```

> `go.work` শুধু Go মডিউল জোড়ে। `onuronOS` (Rust workspace) ও
> `onuron_project` (pnpm monorepo) এর বাইরে।

---

## ২. Go মডিউল ও তাদের ভূমিকা

| মডিউল | ভূমিকা | প্রধান এন্ট্রি |
|---|---|---|
| `nilLang` | canonical ভাষা: লেক্সার, পার্সার, টাইপ চেকার, evaluator, VM, stdlib | `cmd/nil`, `cmd/nilc`, `cmd/nilpkg` |
| `alap-framework` | UI কম্পোনেন্ট, স্টেট, রাউটিং, ওয়েব সার্ভার, ডেটা/ORM | `cmd/` + `compiler/` |
| `nilbazar` | ইকমার্স ওয়েব অ্যাপ: HTTP API + NilLang ডোমেইন + স্টোরফ্রন্ট | `main.go` |
| `nilos-emulator` | অ্যাপ সেশন, ভার্চুয়াল HAL, LSP/DAP ডিবাগিং, API সার্ভার | `cmd/nilstudio`, `cmd/nilosd` (দেখুন README) |
| `pos-app-nilLang` | POS রেফারেন্স অ্যাপ (Alap server + web UI) | `main.go` |
| `notes-app-nilLang` | Notes রেফারেন্স অ্যাপ | `main.go` |
| `music-streaming-nilLang/native-spotify` | ডেস্কটপ মিউজিক প্লেয়ার | `main.go` |
| `music-streaming-nilLang/ototest` | টেস্ট সাবমডিউল | `*_test.go` |

---

## ৩. বড় প্রকল্পের ভেতরে কোথায় কী

### nilLang

```text
nilLang/
├── cmd/          # nil, nilc, nilpkg, nil-lsp, softbusd ...
├── compiler/     # lexer, parser, ast, types, evaluator, vm, object
├── runtime/      # concurrency, task, debug
├── stdlib/       # ফাইল, নেট, JSON, সময় ...
├── pkg/          # softbus, registry, nilui, alap/data
└── docs/         # ভাষা স্পেসিফিকেশন ও স্ট্যাটাস
```

### alap-framework

```text
alap-framework/
├── compiler/     # নিজস্ব ডায়ালেক্টের lexer/parser/types/codegen
├── runtime/vm/   # stack VM
├── ui/           # engine, widgets, layout, theme, render, a11y
├── web/          # router, server, SSR, SSE, WebSocket, session
├── pkg/          # সহায়ক প্যাকেজ
└── examples/     # POS সহ রান্নার উদাহরণ
```

### nilos-emulator

```text
nilos-emulator/
├── cmd/          # কমান্ডলাইন এন্ট্রি
├── internal/
│   ├── api/       # HTTP/WS সার্ভার
│   ├── emulator/  # ডিভাইস, অ্যাপ ইনস্টল, পারমিশন, ম্যানেজার
│   ├── runtime/   # সেশন, ট্রান্সপোর্ট, MockVM প্রোটোকল
│   ├── supervisor/# চলমান সেশন ও HAL ডিসপ্যাচ
│   ├── hal/       # ভার্চুয়াল হার্ডওয়্যার
│   ├── lsp/       # ভাষা সার্ভার
│   ├── sandbox/   # cgroup/Job Object রিসোর্স সীমা
│   └── textutil/  # grapheme-aware টেক্সট
└── docs/
```

### onuronOS

```text
onuronOS/
├── build/        # ইমেজ, QEMU, প্যাকেজিং, যাচাই স্ক্রিপ্ট
├── etc/nilos/    # services.toml (supervision contract)
├── protocol/     # nilprotocol ফ্রেম ও শেয়ার্ড টাইপ
├── runtime/      # nilrt, nilhal, nillang, nilui-gpu, nilsd ...
├── services/     # inputd, powerd, netd, telephonyd, btd ...
├── shell/        # nilshell (Rust)
├── softbus/      # nilbus: mDNS + QUIC/TLS + ctl socket
├── security/     # SELinux policy
├── targets/      # qemu-x86_64, qemu-aarch64, oneplus-fajita, poco-f1
└── android-host/ # বিচ্ছিন্ন Android compatibility
```

### onuron_project

```text
onuron_project/
├── apps/
│   ├── docs/      # এই ডকুমেন্টেশন সাইট (Astro Starlight)
│   ├── store/     # App Store
│   ├── main/      # মার্কেটিং হোম
│   ├── os/        # onuronOS সাইট
│   ├── nil/       # nilLang সাইট
│   └── alap/      # alap সাইট
├── packages/
│   ├── store-schema/  # ম্যানিফেস্ট ও capability ভ্যালিডেশন
│   └── ui/            # শেয়ার্ড Astro কম্পোনেন্ট
└── docs/          # ECOSYSTEM_MATURITY, ROADMAP, LICENSING ...
```

### nilbazar

```text
nilbazar/
├── main.go        # Go/Alap HTTP সার্ভার (ডিফল্ট :8088)
├── data/          # products.json সিড ক্যাটালগ
├── src/
│   ├── main.nil   # NilLang অ্যাপ এন্ট্রি
│   ├── domain/    # money, catalog, cart, coupon, payment, checkout
│   └── ui/        # Navbar, ProductCard, CartDrawer
├── test/          # test_ecommerce.nil
└── public/        # index.html, style.css, app.js, alap-runtime.js
```

---

## ৪. কোন ডিরেক্টরি কোন টুলচেইন দাবি করে

| টুলচেইন | প্রযোজ্য ডিরেক্টরি |
|---|---|
| Go 1.27+ (`go.work`) | উপরের সব Go মডিউল |
| Rust stable (`cargo`) | `onuronOS/` |
| Node 20+/pnpm | `onuron_project/` |
| Nil CLI | `nilbazar/`, `calculator-nilLang/`, `nilbazar/test/` |
| Python 3 | onuronOS-এর কিছু build/verify স্ক্রিপ্ট |

একই টার্মিনালে সব টুলচেইন মিশে গেলে `go`/`cargo`/`pnpm` কোনটি কোন ডিরেক্টরিতে
প্রযোজ্য তা নিয়ে বিভ্রান্তি হয় — তাই কমান্ডের আগে `cd` করে নিন।
