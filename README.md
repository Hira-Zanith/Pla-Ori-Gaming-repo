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
Build/Lint ជាប់ និង tests 173/173 ជាប់។ Mobile viewport បានសាកតាមការកំណត់ទំហំ;
Android/iOS ពិត និង browser ផ្សេងនៅត្រូវសាកបន្ថែម។

## Original Vite template notes

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
