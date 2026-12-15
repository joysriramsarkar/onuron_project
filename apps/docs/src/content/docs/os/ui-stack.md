---
title: UI স্ট্যাক (NilUI · nilshell · nilui-gpu)
description: নেটিভ ডিক্লেয়ারেটিভ UI, Wayland কম্পোজিটর, DRM/KMS রেন্ডারার ও সিমুলেটর — কী প্রমাণিত, কী নয়।
---

onuronOS-এর নেটিভ UI তিনটি স্তরে:

```text
NilLang অ্যাপ + NilUI (ডিক্লেয়ারেটিভ UI মডেল)
        │
        ▼
nilshell (Rust)  ──  সিস্টেম শেল, টার্মিনাল ও অ্যাপ হোস্ট
        │
        ▼
nilui-gpu  ──  Wayland compositor + DRM/KMS presenter
        │
        ▼
inputd ──► evdev ──► Wayland seat (touch · pointer · keyboard)
```

আলাদা করে: **nilsim** ডেস্কটপ সিমুলেটর শেল, যা একই ডিসপ্যাচার হেডলেসে চালায়।

---

## ১. NilUI

NilUI হলো NilLang/Alap-এর ডিক্লেয়ারেটিভ UI মডেল: অ্যাপ গাছের আকারে উইজেট
বর্ণনা করে, আর হোস্ট সেটিকে রেন্ডার করে। এটি Android-এর View সিস্টেম বা
ওয়েব DOM-এর মতো imperative নয়; প্রতিটি ফ্রেমে state → tree → render।

- UI ট্রি তৈরি ও প্রপ/ইভেন্ট সেট করার VM অপারেশন: `OP_UI_CREATE`, `OP_UI_PROP`,
  `OP_UI_EVENT`, `OP_UI_CHILD`, `OP_UI_END`।
- হোস্ট পাশে ট্রি রাখে `nilui-gpu`/এমুলেটর; প্ল্যাটফর্ম বদলালেও অ্যাপ বদলাতে হয় না।
- অ্যাক্সেসিবিলিটি: নোডের role/label সহ a11y ব্রিজ।

---

## ২. nilshell

`nilshell` হলো onuronOS-এর সিস্টেম শেল **এবং** টেক্সট টার্মিনাল (আলাদা কোনো
টার্মিনাল রিপো নেই)। এটি Rust-এ লেখা এবং Rust কম্পোজিটর `nilui-gpu`-এর
সঙ্গে চলে। টার্মিনালের `cd` lexically `.`/`..` সমাধান করে (ফাইল না থাকলেও)।

---

## ৩. nilui-gpu ও Wayland

`runtime/nilui-gpu` একটি **নিজস্ব-লেখা Wayland সার্ভার** (কোনো `libwayland`
নির্ভরতা নেই) এবং DRM/KMS presenter:

- ইমপ্লিমেন্টেড: `wl_display`, `wl_registry`, `wl_compositor`, `wl_surface`,
  `wl_shm`/`wl_shm_pool`/`wl_buffer`, `wl_callback`, `wl_output`, `wl_seat`,
  `wl_touch`, `wl_pointer`, `wl_keyboard` (XKB keymap over `SCM_RIGHTS`),
  xdg-shell core (`xdg_wm_base`/`xdg_surface`/`xdg_toplevel`), মিনিমাল
  `xdg_popup`।
- ড্যামেজ-সীমিত রিড্র: রিড্র অ্যালগরিদম `plan()` একই, যা কম্পোজিটিং করে;
  full-redraw fallback ডকুমেন্টেড।
- ডিফল্টে `wl_shm` (ARGB8888/XRGB8888); `linux-dmabuf` নেই — প্রতিটি ফ্রেম
  কপি হয়।
- DRM/KMS: `/dev/dri/card*`-এ raw ioctl; ioctl নম্বর ও struct লেআউট compile-time
  assert করা।

### যা এখনো নেই (দাবি করবেন না)

- subsurface, `xdg-decoration`, cursor rendering, pointer/keyboard grab,
  key repeat, enforced opaque/input region, non-1 buffer scale, আলাদা popup layer।
- কোনো আসল প্যানেলে চালানো হয়নি; ডেভ কন্টেইনারে `/dev/dri` বা `vkms` না থাকলে
  presenter offscreen ব্যাকএন্ড দেখায় এবং demo বাইনারি exit 2 করে।
- কোনো স্টক GTK/Qt/winit ক্লায়েন্ট এখনো সম্পূর্ণ পরীক্ষিত নয়।

---

## ৪. nilsim (ডেস্কটপ সিমুলেটর)

`nilsim` Windows-এ একটিমাত্র WebView2 এমবেড করে এবং `nilbrowser::chromium` দিয়ে
ড্রাইভ করে; অন্য প্ল্যাটফর্ম ও হেডলেস সেলফটেস্ট একই ফাংশন সিগনেচারের
in-memory মডেল ব্যবহার করে।

- `nilsim --selftest` সব ৩৮টি শেল স্ক্রিন আঁকে, নিয়ন্ত্রণ সংগ্রহ করে, প্রতিটি
  প্রেস করে — তাই "আঁকা হয়েছে কিন্তু হ্যান্ডেল হয়নি" ধরা পড়ে।
- `--export-ui` রেন্ডার করা BMP এক্সপোর্ট করে কোড-রিভিউয়ের জন্য।
- ইনপুট ডিসপ্যাচার `shell_tap`; নতুন কন্ট্রোল যোগ করলে সেটি হ্যান্ডেল করাও
  লাগবে, নাহলে ওয়াকথ্রু ফেল করবে।

---

## ৫. ইনপুট

`inputd` `/dev/input` (evdev) পড়ে এবং `nilprotocol` মডেলে ইভেন্ট পাঠায়;
`nilui-gpu` `WaylandServer::inject_pointer/inject_key/inject_touch` দিয়ে সেগুলো
seat-এ ঢোকায়। ট্র্যাকারের জ্যামিতি থেকে কোঅর্ডিনেট স্কেল হয়, অনুমান নয়।
Gesture (`Tap`, `Swipe`, `Pinch`, ...) শেল-পলিসি — inputd কখনো সেগুলো inject
করে না, কারণ তাহলে একই স্পর্শ দুইবার রিপোর্ট হবে।

---

## ৬. সীমাবদ্ধতা

- হেডলেস/সিমুলেটেড UI টেস্ট আসল প্যানেল বা আসল টাচ হার্ডওয়্যার প্রমাণ নয়।
- GPU ব্যাকএন্ড ও অডিও ব্যাকএন্ড এখনো নেই; সব ফ্রেম CPU কপি।
- Android-এর WebView/সারফেস কম্প্যাটিবিলিটি আলাদা সাবসিস্টেম, নেটিভ UI-এর অংশ নয়।
