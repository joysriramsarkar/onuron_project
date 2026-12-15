---
title: লাইসেন্সিং নীতি
description: ইকোসিস্টেম-ব্যাপী লাইসেন্স নিয়ম, AGPL-3.0-এর প্রকৃত অর্থ এবং ঐতিহাসিক MIT রিলিজ।
---

> **নিয়ম:** প্রকল্প-মালিকানাধীন সব কম্পোনেন্ট **GNU Affero General Public License
> v3.0 (AGPL-3.0)**-এর অধীনে।

উৎস: [`docs/LICENSING.md`](https://github.com/joysriramsarkar/onuron_project/blob/main/docs/LICENSING.md)।

---

## ১. প্রতিটি রিপোজিটরি

| রিপোজিটরি | লাইসেন্স | নোট |
|---|---|---|
| `nilLang` | AGPL-3.0 | Canonical language implementation |
| `onuronOS` | AGPL-3.0 | GPL-3.0 থেকে relicensed (GPLv3 → AGPLv3 অনুমোদিত) |
| `onuron_project` | AGPL-3.0 | Store, docs, ecosystem meta |
| `nilBazar` | AGPL-3.0 | প্রথম-পক্ষের ইকমার্স অ্যাপ |
| `alap-framework` | AGPL-3.0 | `LICENSE` ও README AGPL-3.0 বলে; ঐতিহাসিক MIT রিলিজ প্রযোজ্য (§৩) |
| `nilos-emulator` | AGPL-3.0 | `LICENSE` ও README AGPL-3.0 বলে; ঐতিহাসিক MIT রিলিজ প্রযোজ্য (§৩) |

এই প্রকল্প থেকে প্রকাশিত স্টোর অ্যাপ ম্যানিফেস্টে (স্পষ্ট থার্ড-পার্টি না হলে)
`"license": "AGPL-3.0"` থাকবে। **Terminal `onuronOS`-এর ভিতরে `nilshell`-এ থাকে;
আলাদা কোনো টার্মিনাল রিপোজিটরি নেই।**

---

## ২. AGPL-3.0 আসলে কী বোঝায়

- AGPL-3.0 **বাণিজ্যিক ব্যবহার বা বিক্রি নিষিদ্ধ করে না** — লাইসেন্স মানলে যে কেউ
  সফটওয়্যার (বা তার উপর গড়া সেবা) বিক্রি করতে পারে।
- শক্তিশালী copyleft অর্থ: সফটওয়্যার distribute করলে, বা **নেটওয়ার্কে ব্যবহারকারীকে
  অফার করলে**, সংশ্লিষ্ট **সোর্স কোড** একই লাইসেন্সে ব্যবহারকারীর জন্য উন্মুক্ত করতে হবে।
- derivative work-ও AGPL-3.0-ই থাকবে।

অর্থাৎ নিশ্চয়তা হলো *freedom + source availability*, "বাণিজ্যিক পুনর্বিক্রি নিষিদ্ধ" নয়।

---

## ৩. MIT carve-out — ঐতিহাসিক অবস্থা

> **⚠️ অসঙ্গতি:** এই নথির উৎস (`docs/LICENSING.md`) দাবি করে `alap-framework` ও
> `nilos-emulator`-এর `LICENSE` MIT থাকবে। কিন্তু ওয়ার্কস্পেসের বর্তমান
> `LICENSE` ফাইল এবং দুটির `README` **AGPL-3.0** ঘোষণা করে (§১ টেবিল দেখুন)।
> কোনটি চূড়ান্ত তা maintainer-এর সিদ্ধান্ত; ডকুমেন্টেশন বাস্তব ফাইলের সঙ্গে
> মিলিয়ে রাখা হয়েছে। ভবিষ্যতে বদলালে এখানে আপডেট করুন।

এই দুটি আগে **MIT**-তে প্রকাশিত হয়েছিল। আইনগতভাবে:

- যারা আগের MIT রিলিজ পেয়েছেন, তাদের জন্য সেই কোড MIT-ই থাকে; পরবর্তীতে ভিন্ন
  `LICENSE` যোগ করে পুরনো অনুমতি প্রত্যাহার করা যায় না।
- বর্তমান রিপোজিটরির নতুন কোড তাদের `LICENSE` ফাইলের অধীনে (এখন AGPL-3.0)।
- এই কম্পোনেন্ট ভবিষ্যতে canonical AGPL কোডবেসে মিলিত হলে ঐতিহাসিক MIT কোড তার
  বিদ্যমান অনুমতি ধরে রাখবে।

---

## ৪. নীতি বদলালে

পরিবর্তন আগে এখানে লিপিবদ্ধ করুন, তারপর রিপো-ভিত্তিক প্রয়োগ করুন।

| বিকল্প | বাণিজ্যিক পুনর্বিক্রি নিষিদ্ধ? | "open source"? |
|---|---|---|
| AGPL-3.0 (বর্তমান) | না | হ্যাঁ |
| Source-Available, non-commercial | হ্যাঁ (contractually) | **না** |
| Dual-licence (AGPL-3.0 + paid commercial) | না | হ্যাঁ (AGPL দিক) |

---

## ৫. Contribution ও ownership

- Contribution রিপোর `LICENSE`-এর অধীনে গ্রহণ করা হয়।
- ভবিষ্যতের dual-licensing-এর জন্য maintainer-এর সব contribution relicence করার
  অধিকার লাগবে (যেমন CLA)। সেটি **এখন নেই**, তাই আজ dual-licensing সম্ভব নয়।

---

## ৬. পরবর্তী পড়ুন

- [রোডম্যাপ](/reference/roadmap/)
- [পরিপক্বতা ম্যাপ](/reference/maturity/)
- [ডেভেলপার সাবমিশন গাইড](/store/developer-guide/)
