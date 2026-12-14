# অনুরণ ইকোসিস্টেম — বর্তমান ওয়ার্কস্পেস অবস্থা

**পর্যালোচনার তারিখ:** ১৪ ডিসেম্বর ২০২৬  
**পরিসর:** এই কম্পিউটারের দশটি Git repository; এটি live CI বা remote release যাচাই নয়।

এই নথি workspace-এর Git head, commit message, প্রকল্প নথি এবং নিচের local baseline run-এর ভিত্তিতে তৈরি। remote CI বা release পরীক্ষা করা হয়নি। পর্যালোচনার শুরুতে সব দেখা working tree পরিষ্কার ছিল এবং branch-গুলো configured remote-tracking branch-এর সঙ্গে মিলে ছিল।

## অংশগুলোর অবস্থা

| অংশ | বর্তমান স্তর | সর্বশেষ দেখা পরিবর্তন | প্রধান পরবর্তী বাধা |
|---|---|---|---|
| **nilLang** | ক্যানোনিকাল ভাষা; ইকোসিস্টেমের সবচেয়ে পরিপক্ব অংশ | `main` · `31419a2` · ১৩ ডিসেম্বর: compiled component-এর emit/dispatch helper | shared v1 corpus এখন Go/Rust/Alap-এ চলে; পরের ধাপ feature coverage বাড়ানো ও direct-AST/dispatch সীমা আলাদা gate-এ ধরা |
| **OnuronOS** | Linux-ভিত্তিক functional prototype; hardware-এ যাচাই হয়নি | `test` · `50cd601` · ১৪ ডিসেম্বর: Android compatibility bring-up diagnostics ও GLES RenderEngine | signed native `.nilax`-এর install, handler dispatch, capability grant, private state save/restore gate স্থানীয়ভাবে পাস; rootless sandbox/rootfs ও বাস্তব হার্ডওয়্যার আলাদা সীমা |
| **Alap Framework** | Experimental / early-alpha | `main` · `a78dd95` · ৯ ডিসেম্বর: UI bridge-এর decorated prop coverage | shared v1 corpus পাস; canonical runtime convergence ও broader language behavior এখনও অসম্পূর্ণ |
| **Nilos Emulator** | Host-only prototype; MockVM-ভিত্তিক | `test` · `b3e91ec` · ৬ নভেম্বর | signed package install, permission-gated MockVM state persistence এখন API integration-এ পাস; real NilLang runtime integration বাকি |
| **Onuron Project / Store** | Web ও signed package registry prototype; release app নেই | `test` · `4b7ebc6` · ১০ নভেম্বর: ecosystem table-এর tech-stack নথি | `validate:verify` ও build-এর ফল নতুন করে রেকর্ড করা; store backend/deploy এবং OS/emulator integration gate বাকি |
| **NilBazaar** | পৃথক web/e-commerce demo | `main` · `c250849` · ১৩ ডিসেম্বর: manifest capability ও payment validation | README-র বর্ণনা থেকে বাস্তবে সমর্থিত/পরীক্ষিত flow আলাদা করা; পেমেন্ট সংযোগকে mock বা বাস্তব—যেটি, স্পষ্টভাবে প্রমাণ করা |
| **POS app** | Reference/developer-preview | `main` · `5031276` · ২৪ নভেম্বর | canonical source থেকে package, signature, install ও persistence-এর পূর্ণ পথ |
| **Notes app** | Reference/developer-preview | `test` · `9e396e7` · ২৪ নভেম্বর | restart-এর পর data টিকে থাকা এবং OS/emulator parity |
| **Calculator app** | Reference/developer-preview | `test` · `2b6a098` · ২৪ নভেম্বর | ব্যবহারযোগ্য input/UI সহ signed package-কে OS ও emulator-এ চালানোর release gate |
| **Music app** | Reference/developer-preview | `test` · `199c763` · ২৪ নভেম্বর | real service/runtime integration, persistence ও release যাচাই |

## ১৪ ডিসেম্বরের local baseline

সব কমান্ড WSL/Linux-এ চালানো হয়েছে, যদি আলাদা করে না বলা হয়। এটি remote CI-এর ফল নয়।

| চেক | ফল |
|---|---|
| `nilLang`: `go test ./...` | **পাস**; full suite, conformance ও FFI-সহ |
| Shared v1 language corpus | **Go nilLang, Alap এবং Rust runtime—প্রতিটিতে ৪/৪ semantic case পাস**; fixture SHA-256 `d666fa8f42751fb933815bf0dd7e65ec2e570d0b6b9b9126194503a9d3d5252a` |
| `alap-framework`: `go test ./...` | **পাস** |
| `nilos-emulator`: `go test ./...` | **পাস** |
| `nilbazar`: `go test ./...` | **পাস** |
| POS, Notes, Music `native-spotify` Go suites | **পাস** |
| Calculator `test/test_calculator.nil` | **২১/২১ পাস** |
| Store `validate:verify` | **৬/৬ package signature পাস**; lockfile policy-তে ৪৯১ entry পাস |
| `nilos-emulator`: signed `.nilax` API integration | **পাস**; signature trust, manifest storage grant/revoke, pause persistence, denial on restore, grant-এর পর restore। Runtime স্পষ্টতই MockVM, NilLang execution নয় |
| `onuron_project`: `pnpm build` | **৬/৬ build task পাস**; custom NilLang Shiki grammar-এ `nil` fence warning মিটেছে। Starlight 0.30.6-এর Pagefind launcher এখনও Node `DEP0190` (`shell:true`) warning দেয় |
| Music `ototest`: `go test ./...` + playback | **পাস** ALSA dev package যোগের পর; `ALSA_CONFIG_PATH`-এর virtual null sink-এ `go run .` playback শেষ হয়েছে। WSL-এ physical ALSA card নেই—hardware audio যাচাই হয়নি |
| OnuronOS: `cargo test --workspace --locked` | **পাস** root-privileged WSL run; full workspace ও doc tests। Rootless WSL namespace sandbox suite `EPERM` পায়; remote CI যাচাই করা হয়নি |

## ইকোসিস্টেম জুড়ে দেখা ঝুঁকি

1. **স্ট্যাটাস নথি পিছিয়ে আছে।** `ECOSYSTEM_MATURITY.md` এবং `ROADMAP.md`-এর বিস্তারিত অংশ ১২ অক্টোবরের। OnuronOS plan-এ Phase A1-এর পুরোনো rationale-কে ১৪ ডিসেম্বরের নোটে ঐতিহাসিক বলে চিহ্নিত করা হয়েছে; CI-এর negative-control sub-check-এর আলাদা প্রমাণ এখনও চাওয়া আছে।
2. **ভাষা-সামঞ্জস্যের প্রমাণ এখনও ছোট subset।** একই hash-সহ চারটি semantic fixture Go, Rust subset ও Alap-এ চলছে; এটি পূর্ণ ভাষা-সমতার দাবি নয়।
3. **একটি end-to-end native app এখনও release gate।** OS native app path এবং emulator signed-package path আলাদা করে পরীক্ষা হয়েছে; দুটিতে একই production app চালানো হয়নি, আর emulator এখনও MockVM-ভিত্তিক।
4. **হার্ডওয়্যার ও Android status সীমিত।** কোনো physical device tested বলে প্রমাণ নেই; OnuronOS-এর Android compatibility পরীক্ষামূলক এবং সর্বশেষ commit অনুযায়ী Android boot সম্পূর্ণ হয়নি।
5. **স্থানীয় baseline ও CI আলাদা।** Go ও Store checks-এর local pass remote CI সবুজ প্রমাণ করে না। আগের audit-এর Windows subprocess/Python failure-গুলোও নতুন করে পরীক্ষা করা হয়নি।

## পরবর্তী কাজের ক্রম

সব ক্ষেত্র সমান গুরুত্বপূর্ণ; তবে cross-repo নির্ভরতার কারণে একই ধারায় এগোবে:

1. **Baseline matrix সম্পূর্ণ করা:** local pass-এর সঙ্গে remote CI ফল, pinned toolchain, Windows/ARM64 run এবং ALSA-সহ Music environment মিলিয়ে নথি তৈরি করা।
2. **Canonical language contract:** Go, Rust subset ও Alap-এর supported feature তালিকা এবং shared conformance result একসঙ্গে হালনাগাদ করা।
3. **একটি native app-এর পূর্ণ পথ:** ছোট reference app বেছে source থেকে signed package, OS/emulator install, permission check ও data persistence পর্যন্ত স্বয়ংক্রিয় gate সম্পূর্ণ করা।
4. **OnuronOS hardening:** boot/recovery, IPC authorization, rollback, QEMU architecture matrix ও Android compatibility-কে পৃথক evidence-সহ সম্পন্ন করা; hardware claim-এর আগে reference-device log চাই।
5. **Alap, emulator, web/store ও companion apps:** canonical runtime-এর সঙ্গে integration, বাস্তব status, license/supply-chain gate এবং deploy/release evidence যোগ করা।

এই snapshot-এর local baseline উপরের টেবিলে লেখা আছে; এটি remote CI, physical hardware support বা release readiness-এর প্রমাণ নয়। অবশিষ্ট কাজ হলো language corpus বাড়ানো, production NilLang runtime-কে emulator ও hardware-এ যুক্ত করা, Android boot matrix চালানো এবং Starlight-এর upstream `DEP0190` warning দূর করা।
