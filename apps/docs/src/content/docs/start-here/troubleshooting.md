---
title: সমস্যা সমাধান (Troubleshooting)
description: বিল্ড, টেস্ট, রানটাইম ও পরিবেশজনিত সাধারণ ত্রুটি এবং তাদের কারণভিত্তিক সমাধান।
---

এই পৃষ্ঠাটি ইচ্ছাকৃতভাবে **ত্রুটি-বার্তাভিত্তিক**: আগে ত্রুটিটি চিনুন, তারপর কারণ ও
সমাধান। অনুরণ ইকোসিস্টেমের প্রতিটি প্রজেক্ট আলাদা টুলচেইনে চলে, তাই বেশিরভাগ
সমস্যা আসলে "ভুল ডিরেক্টরি" বা "ভুল টুলচেইন"।

> **নীতি:** কোনো ত্রুটি লুকিয়ে রাখবেন না। `|| true`, খালি `except`, বা
> `2>/dev/null` দিয়ে সাইলেন্ট করে দিলে সেটি পরে আরও বড় সমস্যা হয়ে ফিরে আসে।

---

## ১. Go ওয়ার্কস্পেস

### `directory prefix . does not contain modules listed in go.work`

আপনি ওয়ার্কস্পেস রুটে আছেন কিন্তু ওই ডিরেক্টরিতে নিজে কোনো `go.mod` নেই। এটি
নরমাল: রুটের `go.work` সদস্য মডিউলগুলোকে জোড়ে, কিন্তু `go test ./...` সবসময়
কোনো একটি সদস্য মডিউলের ভেতর থেকে চালাতে হয়।

```bash
# ভুল: ওয়ার্কস্পেস রুট থেকে
go test ./...

# ঠিক: নির্দিষ্ট মডিউলের ভেতরে
cd nilLang && go test ./...
cd ../alap-framework && go test ./...
```

সদস্য তালিকা: ওয়ার্কস্পেস রুটের `go.work` দেখুন।

### `go: go.mod requires go >= X (running go Y)`

`go.work` ও কিছু `go.mod` এক টুলচেইন দাবি করে (বর্তমানে workspace লাইনটি
`go 1.27`), আর আপনার ইনস্টল করা Go পুরোনো। সমাধান: Go আপডেট করুন, অথবা
`go version` দেখে নিশ্চিত করুন `PATH`-এ নতুন টুলচেইনটিই প্রথমে আছে।

### `no required module provides package ...`

নির্ভরতা ডাউনলোড হয়নি বা আপনি ভুল মডিউলে আছেন:

```bash
go mod download
go mod tidy   # শুধু মডিউলের ভেতরে, ওয়ার্কস্পেস রুটে নয়
```

---

## ২. `nil` CLI পাওয়া যাচ্ছে না

দেখতে পাবেন: `bash: nil: command not found`।

`nil` বাইনারিটি `nilLang` থেকে বিল্ড করতে হয়:

```bash
cd nilLang
go build -o bin/nil ./cmd/nil
export PATH="$PWD/bin:$PATH"
nil --help
```

Windows-এ `bin/nil.exe` আগে থেকেই থাকতে পারে; Linux/WSL-এ `.exe` স্বাভাবিকভাবে
চলে না, তাই নিজের প্ল্যাটফর্মের জন্য বিল্ড করুন।

:::tip
প্রতিবার নতুন টার্মিনালে `PATH` সেট করতে না চাইলে `~/.bashrc`-এ লাইনটি যোগ করুন।
:::

---

## ৩. alap-framework / VM

### `runtime error: NilLang panic: ...` / index out of range

এটি সাধারণত ভাষা-লেভেল বাগ বা সীমা লঙ্ঘন। আগে দেখুন ত্রুটিতে কোন ফাইল ও লাইন
আছে; তারপর ক্ষুদ্রতম প্রোগ্রাম দিয়ে পুনরুৎপাদন করুন এবং alap-framework-এ
ইস্যু হিসেবে জমা দিন। `a[0] = 5`-এর মতো ইনডেক্স অ্যাসাইনমেন্ট সম্প্রতি সমর্থিত।
তাই পুরোনো বিল্ড ব্যবহার করলে `go build ./...` দিয়ে রিফ্রেশ করুন।

### `concurrent map write` / `send on closed channel`

পুরোনো `spawn`/সাবস্ক্রিপশন কোডে এই race ছিল; বর্তমান ট্রি আপডেট করা থাকলে
`go test -race ./...` দিয়ে যাচাই করুন। এখনো দেখা গেলে বাস্তব বাগ — রিপোর্ট করুন।

---

## ৪. nilos-emulator ও API সার্ভার

### `address already in use`

একই পোর্টে আগের এমুলেটর প্রসেস চলছে:

```bash
ss -ltnp | grep <port>
kill <pid>
```

### `go test ./internal/api/` ধীর বা টাইমআউট

API টেস্টগুলো আসল HTTP সার্ভার বাইন্ড করে, তাই প্যারালাল টেস্টে স্লো হতে পারে।
আলাদা চালান:

```bash
go test ./internal/api/ -count=1 -v
```

### LSP/ডিবাগ সেশন অচল

`nilos-emulator` বন্ধ করে আবার চালু করুন। এমুলেটরের সেশন ম্যাপে আটকে থাকা
পুরোনো সেশন এখন অ্যাপ exit-এ পরিষ্কার হয়; তারপরও সমস্যা থাকলে
`internal/supervisor`-এ রিপোর্ট করুন।

---

## ৫. onuronOS (Rust)

### `cargo: command not found`

```bash
source "$HOME/.cargo/env"
cargo --version
```

### sandbox টেস্ট `EPERM` দিয়ে ফেল

`runtime/nilrt` টেস্টগুলো `unshare(CLONE_NEW*)` ডাকে, যা আনপ্রিভিলেজড
কন্টেইনারে অনুমোদিত নয়। ডেভ হোস্টে ডকুমেন্টেড fallback ব্যবহার করুন:

```bash
CI=true cargo test --workspace
# অথবা
NILRT_ALLOW_INSECURE_DEV=1 cargo test --workspace
```

:::caution
এই fallback শুধু ডেভেলপমেন্ট সুবিধার জন্য; আসল ডিভাইস/রুটে এটি ছাড়াই
isolation কার্যকর হয়। কখনো প্রোডাক্ট ডিফল্ট হিসেবে সেট করবেন না।
:::

### `error: linker 'cc' not found` / quinn/rustls বিল্ড ব্যর্থ

QUIC/TLS স্ট্যাক (`quinn`, `rustls`, `ring`) ক্রেটে C টুলচেইন লাগে। Debian-এ:

```bash
sudo apt install build-essential
```

Windows dev-host-এ `softbus/src/quic.rs` `cfg(unix)`-এর বাইরে, তাই সেখানে এই
নির্ভরতাগুলো বিল্ড হয় না।

### `pkg-config not found` / GTK/Wayland ক্রেট

`nilui-gpu` বা shell বিল্ডে সিস্টেম লাইব্রেরি লাগতে পারে। ত্রুটিতে নাম থাকা
package ইনস্টল করুন; তবে হেডলেস টেস্টের জন্য `cargo test -p <crate>` চালানোই
সাধারণত যথেষ্ট।

---

## ৬. QEMU ও বুট

### এমুলেটরের System Mode নেই

এমুলেটর QEMU ইমেজ না পেলে সৎভাবেই `available: false` দেখায়, ভুয়া লগ নয়।
সমাধান:

```bash
sudo apt install qemu-system-x86 qemu-system-arm
```

তারপর onuronOS-এর `build/` স্ক্রিপ্ট দিয়ে ইমেজ তৈরি করে এমুলেটরে দেখান।

### বুট হয়ে recovery-তে চলে যায়

কয়েকবার ফেল করা বুটের পর `nilrecovery` আসে — এটি ইচ্ছাকৃত নিরাপত্তা। লগে
`TooManyFailedBoots` থাকলে ডেটা ডিস্ক ঠিক আছে কি না দেখুন। বিস্তারিত:
[রিকভারি](/os/recovery/)।

---

## ৭. onuron_project ও ডকুমেন্টেশন সাইট

### `pnpm: command not found` / ভুল pnpm সংস্করণ

```bash
corepack enable
pnpm --version   # package.json-এ packageManager: pnpm@...
pnpm install
```

### `ERR_PNPM_NO_MATCHING_VERSION` / লকফাইল ড্রিফট

`pnpm-lock.yaml`-এর সঙ্গে `package.json` মিলছে না। `pnpm install` চালান
(লকফাইল আপডেট হবে) এবং পরিবর্তনটি সচেতনভাবে কমিট করুন।

### ডকস ডেভ সার্ভার পোর্ট দখল

ডকুমেন্টেশন সাইট ডিফল্ট `4326`-এ চলে:

```bash
pnpm --filter @onuron/site-docs dev
# অন্য পোর্টে:
pnpm --filter @onuron/site-docs exec astro dev --port 4327
```

### `Registry valid` নয় / contract mirror

```bash
pnpm validate          # registry ম্যানিফেস্ট যাচাই
pnpm contracts:check   # NilLang contract mirror ড্রিফট
```

`contracts:check` ফেল করলে mirror পুনঃসিঙ্ক করুন:

```bash
pnpm --filter @onuron/store-schema contracts:sync
```

---

## ৮. NilBazaar

### `/api/nilang/run` বা `/api/nilang/test` 403

নিরাপত্তার জন্য NilLang এক্সিকিউশন ডিফল্টে বন্ধ। লোকাল ডেভে:

```bash
NILBAZAR_ENABLE_NILANG=1 go run .
```

টোকেন সেট থাকলে হেডার দিতে হবে:

```bash
curl -X POST -H "X-Nilbazar-Token: $NILBAZAR_TOKEN" \
  http://127.0.0.1:8088/api/nilang/test
```

টোকেন না থাকলে endpoint শুধু localhost থেকে চলে।

### `data/products.json not read`

সার্ভার `./data/products.json` চায়, তাই **nilbazar ডিরেক্টরি থেকে** চালান:

```bash
cd nilbazar
go run .
```

### চেকআউট 400: `a valid 11-digit phone number is required`

সার্ভার এখন গ্রাহকের নাম, ১১-ডিজিটের ফোন, ঠিকানা এবং পেমেন্ট গেটওয়ে যাচাই
করে। ব্রাউজারের ডিফল্ট মান পূরণ করলেও সঠিক ফোন নম্বর ও পূর্ণ ঠিকানা দিন।

### NilLang ডোমেইন টেস্ট ফেল

```bash
cd nilbazar
nil run test/test_ecommerce.nil
```

টেস্ট ফেল করলে এখন প্রসেসটি **নন-জিরো এক্সিট** করে (আগে লোকাল `assert`
শ্যাডো করার কারণে 0 হতো)। আউটপুটে [FAIL] লাইন দেখে সংশ্লিষ্ট ডোমেইন ফাইল ঠিক করুন।

---

## ৯. POS অ্যাপ

### `POS_API_TOKEN not configured`

মিউটেটিং endpoint-গুলো `503` দেবে। `.env`-এ টোকেন সেট করুন:

```bash
POS_API_TOKEN=<long-random-token> go run .
```

### `DATABASE_URL environment variable is not set`

Neon/PostgreSQL সংযোগ ছাড়া অ্যাপ **in-memory seeded database**-এ চলে (ডেটা
রিস্টার্টে হারায়)। আসল ডেটা চাইলে `.env`-এ `DATABASE_URL` দিন; নাহলে এটি
প্রত্যাশিত আচরণ, ক্র্যাশ নয়।

### `forbidden cross-origin state mutation`

মিউটেটিং রিকোয়েস্টগুলোর `Origin` অবশ্যই localhost/127.0.0.1 হতে হবে।
ব্রাউজারে `http://localhost:<port>` দিয়ে খুলুন, অন্য হোস্টname দিয়ে নয়।

---

## ১০. SoftBus ও TLS

### `softbus: TLS not implemented without CertFile/KeyFile`

`EnableTLS: true` দিলে সার্টিফিকেট বাধ্যতামূলক; প্লেইন TCP-তে নীরবে নেমে যাওয়া
গ্রহণযোগ্য নয়। `TransportConfig`-এ `CertFile` ও `KeyFile` দিন, অথবা
ডেভেলপমেন্টে TLS বন্ধ রাখুন।

### পিয়ার পাওয়া যাচ্ছে না

- দুটি ডিভাইস একই LAN/সাবনেটে আছে কি না দেখুন।
- mDNS (UDP 5353) ব্লক করছে কি না দেখুন; কিছু কন্টেইনার নেটওয়ার্ক এটিকে আটকায়।
- QUIC পোর্ট (ডিফল্ট `7979`) ফায়ারওয়ালে খোলা আছে কি না দেখুন।

### `certificate ... does not match the pinned certificate`

TOFU (trust-on-first-use) সত্যিই কাজ করছে: একই `device_id`-র জন্য ভিন্ন
সার্টিফিকেট এসেছে। ডিভাইসের `known_peers.json` (ডিফল্ট
`~/.local/state/nilbus/known_peers.json`) পরীক্ষা করুন। ডিভাইস সত্যিই
রিইনস্টল হলে সেই নির্দিষ্ট এন্ট্রি মুছে আবার সংযুক্ত হন। সন্দেহজনক হলে
কখনো পিন মুছবেন না।

---

## ১১. ডকুমেন্টেশন ভুল বা পুরোনো তথ্য

তথ্যগত ভুল পেলে: পৃষ্ঠার নিচের **"পৃষ্ঠা সম্পাদনা করুন"** লিংক ব্যবহার করুন,
অথবা রিপোতে ইস্যু খুলুন। কোন দাবি যদি কোন সোর্স ফাইলের সাথে না মেলে, সোর্স
ফাইলটিই সত্য — ডকুমেন্টেশন তা অনুসরণ করবে।
