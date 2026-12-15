---
title: SoftBus (ডিস্ট্রিবিউটেড লেয়ার)
description: ডিভাইস আবিষ্কার, QUIC/TLS পিয়ার সংযোগ, কন্ট্রোল সকেট, হ্যান্ডঅফ এবং NilLang-এর Go SoftBus প্যাকেজ।
---

**SoftBus** অনুরণের লোকাল-ফার্স্ট ডিস্ট্রিবিউটেড লেয়ার: একই LAN-এ থাকা
ডিভাইসগুলোকে খুঁজে বের করা, তাদের সাথে সংযোগ করা এবং ক্লিপবোর্ড/টাস্ক
হ্যান্ডঅফের মতো কাজ করা। এর দুটি বাস্তবায়ন আছে:

| বাস্তবায়ন | ভাষা | ভূমিকা |
|---|---|---|
| `onuronOS/softbus` (`nilbus` daemon) | Rust | OS-লেভেল পিয়ার ডিসকভারি, QUIC/TLS, কন্ট্রোল সকেট |
| `nilLang/pkg/softbus` | Go | ভাষা-লাইব্রেরি: ট্রান্সপোর্ট, সেশন, RPC, ফাইল ট্রান্সফার, ডিসকভারি |

দুটো আলাদা প্রোটোকল/স্কোপ — একটি OS সার্ভিস, অন্যটি NilLang অ্যাপের জন্য
লাইব্রেরি। এদের একই "SoftBus" নামে ডাকলেও ওয়্যার-ফরম্যাট অভিন্ন নয়।

---

## ১. `nilbus` daemon (onuronOS)

```text
mDNS-SD (_nilbus._udp.local.)
        │  discover: device_id, quic_port
        ▼
PeerMap ──► QUIC/TLS 1.3 endpoint (0.0.0.0:7979)
        │            │
        │            ├── self-signed per-device certificate
        │            └── TOFU pin (SHA-256) per device_id
        ▼
/run/nilos/bus.sock  ◄── nilprotocol frames (ONUR magic) বা plain-text
        │
        └──► LIST_PEERS · PING · HANDOFF <peer> <app> <hex>
```

মূল তথ্য:

- **ডিফল্ট QUIC পোর্ট:** `7979`।
- **কন্ট্রোল সকেট:** `/run/nilos/bus.sock` (Unix socket; `nilsd::auth` policy
  অনুযায়ী ক্লায়েন্ট অনুমোদিত)।
- **ডিভাইস আইডি:** `/data/nilos/device_id`; না থাকলে hostname থেকে
  `<hostname>-bus` তৈরি হয়ে সেভ হয়।
- **mDNS সার্ভিস:** `_nilbus._udp.local.`, TXT-এ `device_id` ও `quic_port`।
- **নিরাপত্তা:** স্ব-স্বাক্ষরিত সার্টিফিকেট + trust-on-first-use। প্রথমবার
  দেখা পিয়ারের SHA-256 ফিঙ্গারপ্রিন্ট সেভ হয় (`~/.local/state/nilbus/known_peers.json`,
  `NILBUS_KNOWN_PEERS` দিয়ে বদলানো যায়); পরে একই `device_id` ভিন্ন
  সার্টিফিকেট দিলে সংযোগ প্রত্যাখ্যাত হয়। TLS হ্যান্ডশেকের সিগনেচারও
  rustls-এর মাধ্যমে সত্যিকারভাবে যাচাই হয়।
- **প্ল্যাটফর্ম:** Linux/Unix-এ সম্পূর্ণ ডেমন; Windows dev-host-এ stub যা
  "Linux-only binary" বলে বন্ধ হয়।

### কন্ট্রোল কমান্ড

```text
LIST_PEERS                 → peer@addr:port,... অথবা EMPTY
PING <peer>                → OK peer=<peer> reachable
HANDOFF <peer> <app> <hex>  → হ্যান্ডঅফ ফল
```

`nilprotocol` ফ্রেমে একই কাজ `SoftBusListPeers`, `SoftBusHandoffTask`,
`SoftBusClipboardSync` মেসেজ টাইপে পাওয়া যায়। ফ্রেমের সর্বোচ্চ পেলোড
`1 MiB` এবং কন্ট্রোল সকেট এখন সম্পূর্ণ ফ্রেম না পড়া পর্যন্ত পড়ে (আগে এক
`read`-এ ২০৪৮ বাইটে কেটে যেত)।

---

## ২. `pkg/softbus` (nilLang / Go)

```text
Discovery (UDP multicast, _nilang-softbus._tcp.local., port 5353)
        │
        ▼
Transport (TCP; EnableTLS হলে TLS 1.2+) ──► Connection (per device)
        │
        ├── SessionManager   (session lifecycle, sequence numbers)
        ├── RPCServer/RPCClient (JSON request/response)
        └── FileTransferManager (chunked send, checksum)
```

- `TransportConfig`: `MaxConnections` (ডিফল্ট 16), `ConnectionTimeout` (10s),
  `KeepAliveInterval` (30s), `EnableTLS` (ডিফল্ট false), `CertFile`/`KeyFile`।
- TLS চাইলে সার্টিফিকেট ছাড়া প্লেইন TCP-তে নেমে যায় না — স্পষ্ট এরর দেয়।
- একক বার্তার সর্বোচ্চ আকার `1 MiB` (`maxMessageBytes`)।
- `EnableQUIC` ফিল্ড কনফিগে আছে, কিন্তু বর্তমান Go ট্রান্সপোর্ট TCP/TLS
  ব্যবহার করে; QUIC আসলে `nilbus` (Rust) দিকে। এটি ভবিষ্যতের জন্য সংরক্ষিত ফিল্ড।
- ইনবাউন্ড সংযোগ `MaxConnections` পর্যন্ত; বেশি হলে প্রত্যাখ্যান ও লগ।

NilLang থেকে ব্যবহারের উদাহরণ: বর্তমানে নেই — `pkg/softbus` একটি **Go
লাইব্রেরি**, NilLang evaluator/VM-এ এর কোনো builtin বাইন্ডিং যোগ করা হয়নি।
Go কোড থেকে ব্যবহার:

```go
discovery := softbus.NewDiscovery("dev-1", "Desktop", "desktop")
_ = discovery.Start()
defer discovery.Stop()

transport := softbus.NewTransport("dev-1", softbus.DefaultTransportConfig())
_ = transport.Listen(9000)
```

---

## ৩. সেশন, RPC ও ফাইল ট্রান্সফার

- **সেশন:** `SessionManager.CreateSession(dest)` → `ActivateSession` →
  `CloseSession`; মেয়াদোত্তীর্ণ সেশন পরিষ্কার হয়।
- **RPC:** `RPCServer.Register("method", handler)` ও
  `RPCClient.Call(target, "method", params)`; উত্তর `RPCResponse`/`RPCError`।
- **ফাইল:** `FileTransferManager.SendFile(path, dest)` চাংক করে পাঠায়,
  SHA-256 চেকসাম যাচাই করে; প্রগ্রেস ও ক্যান্সেল সমর্থিত।

---

## ৪. সীমাবদ্ধতা

- OS daemon ও Go লাইব্রেরির প্রোটোকল এক নয়; ক্রস-কম্প্যাটিবিলিটি দাবি করা হয় না।
- হার্ডওয়্যারে কোনো পিয়ারের সাথে বাস্তবে পরীক্ষিত নয়; QEMU/হোস্ট সীমাবদ্ধতা আছে।
- TOFU প্রথম সংযোগে MITM ঠেকাতে পারে না (TOFU-এর স্বাভাবিক সীমা); পিন মুছবেন না।
- Go ট্রান্সপোর্টে TLS ডিফল্টে বন্ধ; ইন্টারনেটে এক্সপোজ করলে সার্টিফিকেট দিন।

---

## ৫. সম্পর্কিত পেজ

- [onuronOS আর্কিটেকচার](/os/architecture/) · [নিরাপত্তা](/os/security/)
- [nilLang capabilities](/nil/capabilities-and-effects/)
- [সমস্যা সমাধান: SoftBus/TLS](/start-here/troubleshooting/)
