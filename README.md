# PLA ORI GAMING

Project នៅ `E:\Program\pla-ori-gaming` ប្រើ React 19.3.1, Vite 8.3.4 និង Phaser 3.90.0 ដែលដំឡើងស្រាប់។

```sh
npm run dev
npm run lint
npm run build
node --test src/games/khmer-village/*.test.mjs
```

បើក URL ដែល Vite បង្ហាញ រួចទៅ `/play/khmer-village`។
ចុច **ពេញអេក្រង់** នៅ toolbar ឬខាងលើ modal ដើម្បីចូល Fullscreen;
ចុចប៊ូតុងចាកចេញ ឬ Escape ដើម្បីត្រឡប់។
បើ browser មិនគាំទ្រ ឬបដិសេធ សូមប្រើ **ពង្រីកផ្ទៃលេង**។
ជម្រើស CSS នេះអាចនៅមាន Browser Toolbar។
មុខងារនេះរក្សា Quest 12 និង Save ចាស់; មិនបង្កើត Phaser instance ថ្មីពេលប្ដូរទំហំ។

សូមអាន [ការណែនាំហ្គេម និងវិធីសាក Fullscreen](src/games/khmer-village/README.md)
និង [វឌ្ឍនភាព/លទ្ធផលផ្ទៀងផ្ទាត់](GAME_PROGRESS.md)។
បានសាក Native Fullscreen ពិតក្នុង in-app browser និង CSS fallback ដាច់ដោយឡែក។
Build/Lint ជាប់ និង tests 193/193 ជាប់ (Update តួអង្គ/សមិទ្ធផល/Replay ថ្ងៃទី ២៨ តុលា ២០២៦)។ Mobile viewport បានសាកតាមការកំណត់ទំហំ;
Android/iOS ពិត និង browser ផ្សេងនៅត្រូវសាកបន្ថែម។

## English និងខ្មែរ — ៣០ តុលា ២០២៦

Khmer Village Adventure ចាប់ផ្ដើមជា **English**។ ជ្រើស **English / ខ្មែរ** នៅ Toolbar ឬខាងលើម៉ឺនុយ;
ជម្រើសនេះនៅប្រើបានក្នុង Fullscreen។ អត្ថបទ Quest, Dialogue, Journal, Mini-game និងស្លាកផែនទីប្ដូរភ្លាមៗ។
ភាសារក្សាទុកដាច់ពី Save នៅ `pla-ori:khmer-village:language` (`en` ឬ `km`)។ Quest 12 និង Save v3 ដដែល។
បើមិនមានជម្រើសត្រឹមត្រូវ ឬអាន storage មិនបាន នឹងប្រើ English; បើរក្សាភាសាមិនបាន អាចប្រើក្នុង session នោះ
ហើយមានសារជូនដំណឹង។ Update នេះសម្រាប់ Khmer Village តែប៉ុណ្ណោះ; ហ្គេមផ្សេង និងភាសាវេបសាយដដែល។

សាក៖ ប្ដូរភាសាពេលនៅពាក់កណ្ដាល Mini-game → ពិនិត្យជំហានដដែល → Reload ដើម្បីពិនិត្យភាសាដែលបានជ្រើស។
ប៊ូតុង **Fullscreen / ពេញអេក្រង់** និង **Expand play area / ពង្រីកផ្ទៃលេង** ប្រើរបៀបដូចខាងលើ។
Build/Lint **PASS**, tests **203/203 PASS** (Village 99, LAST SURVIVOR 35, ហ្គេមផ្សេង 69)។
បានសាកការប្ដូរភាសា, Pause/Resume, Native Fullscreen ពិត និង CSS fallback ដាច់ដោយឡែកក្នុង browser;
mobile viewport បានសាក ប៉ុន្តែ Android/iOS ពិតនៅត្រូវសាកបន្ថែម។ មិនមាន dependency ថ្មី។

## Update តួអង្គ សមិទ្ធផល និង Replay

- Start ឬ Pause → **តួអង្គរបស់ខ្ញុំ**៖ សក់ 2 រូបរាង, ពណ៌អាវ/ក្រមា, Preview, រក្សាទុក និងបោះបង់។
- **សមិទ្ធផល**៖ 6 ប្រភេទ គណនាពីជំពូក 3, Quest 12, Journal 17 និង Replay 11។
  Save ចាស់ទទួលសិទ្ធិពីបេសកកម្ម/កំណត់ត្រាដែលបានបំពេញរួច។ ពណ៌រង្វាន់ជាជម្រើសតុបតែង។
- **លេងសកម្មភាពម្ដងទៀត**៖ Mini-game 11 បើកក្រោយ Quest ពាក់ព័ន្ធ។ Retry/Exit មិនប្ដូរ Quest ឬស្នាដៃដើម។
- Ending មានបន្តរុករក, Replay, សមិទ្ធផល និងត្រឡប់ទំព័រដើម។ ម៉ឺនុយទាំងអស់នៅក្នុង Fullscreen ដដែល។
- Save key និង payload version 3 ដដែល; appearance និង replays ជា fields បន្ថែមដែលមាន defaults។

សាក៖ ប្ដូររូបរាង → រក្សាទុក → Reload → ពិនិត្យជម្រើសដដែល; ប្ដូរម្ដងទៀត → បោះបង់។
បន្ទាប់មក Replay សកម្មភាពដែលបានបើក ហើយពិនិត្យថាចំនួន Quest និង Collection នៅដដែល។
ប្រើ hostname/port ដើមដើម្បីបន្ត Save របស់អ្នក។ QA ថ្ងៃទី ២៩ តុលា ប្រើ port 5177 ដាច់ពីការលេងនៅ port 5176។
Replay ទាំង 11 បានលេងចប់តាម Browser UI ពិត; Reload រក្សា 11/11 និង Quest/Collection ដើម។
ការណែនាំលម្អិត និង fixtures សម្រាប់អ្នកអភិវឌ្ឍនៅ [README ហ្គេម](src/games/khmer-village/README.md)។

## Original Vite template notes

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
