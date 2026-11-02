# ដំណើរផ្សងព្រេងភូមិខ្មែរ

## ផ្ទៃលេង Fullscreen — ៣១ តុលា ២០២៦

### របៀបលេង និងសាក

1. រត់ `npm run dev` ក្នុង `E:\Program\pla-ori-gaming` ហើយបើក `/play/khmer-village` តាម URL របស់ Vite។
   ប្រើ hostname/port ដដែលដើម្បីបន្ត Save ដដែល។ ចុច **Play fullscreen / លេងពេញអេក្រង់**
   ឬ **Continue fullscreen / បន្តពេញអេក្រង់**។ ស្នើ API តែពីការចុចរបស់អ្នកលេង មុនការងារ async របស់សំឡេង។
2. បើ API មិនគាំទ្រ ប៊ូតុងបង្ហាញ **Play in expanded view / លេងលើផ្ទៃពង្រីក** ហើយប្រើ CSS fallback។
   បើ native request ត្រូវបដិសេធ ហ្គេមនៅលេងបាន និងបង្ហាញសារ; ចុច **Expand play area / ពង្រីកផ្ទៃលេង** ដោយខ្លួនឯង។
   CSS fallback អាចនៅមាន Browser Toolbar។ មិនបង្ខំ orientation lock ទេ។
3. Fullscreen ទុកផែនទីពេញទទឹង។ **Quests & chapters / បេសកកម្ម និងជំពូក** បើកតម្រុយ បញ្ជី Quest,
   ជម្រើសជំពូកដែលបានបើក និងសម្ភារៈរៀបចំពិធីជំពូកទី 1។ Toolbar មាន Journal និង Collection។
4. WASD/ព្រួញ ដើរ, E/Space សន្ទនា។ ប៊ូតុងចលនា 44px រៀប 2 ជួរ ហើយអាចចុចជាប់បាន។
   ប្រើ Pause ដើម្បីផ្អាក; **Exit fullscreen / ចាកចេញពីពេញអេក្រង់** ឬ Escape ចាកចេញពី Fullscreen។
   Escape នៅក្នុង Fullscreen មិនបិទម៉ឺនុយ ឬ Pause ស្ទួនទេ។ ខាងលើម៉ឺនុយក៏មានប៊ូតុងចាកចេញ។
5. សាក English/ខ្មែរ, Journal, Quest modal និង Replay ស្រូវនៅពាក់កណ្ដាល រួចចូល/ចេញ Fullscreen និងប្ដូរទំហំ។
   ជំហាន Mini-game ត្រូវនៅដដែល។ សាកបន្ថែមលើទូរសព្ទពិត ទាំងទិសបញ្ឈរ/ផ្ដេក និងតំបន់ notch/home indicator។

### កូដ និងលទ្ធផល

- `KhmerVillage.jsx` បន្ថែម welcome CTA និងជម្រើសជំពូក/សម្ភារៈក្នុង Quest modal;
  `Fullscreen.css` រៀបផ្ទៃលេង និង controls; `locales/ui.en.js` បន្ថែមអត្ថបទ English។
- ប្រើ fullscreen controller និង ResizeObserver ដើម។ មិន remount Phaser, មិនប្ដូរ world coordinates,
  Quest 12, Save schema v3 ឬ dependencies។ ការប្ដូរផ្ទៃលេងដោះ keyboard/touch input ដែលកំពុងចុចជាប់។
- `npm run lint` និង `npm run build`: **PASS**។ Tests ទាំងអស់ **204/204 PASS** (Village 100, LAST SURVIVOR 35, ផ្សេង 69)។
  PowerShell: `$gameTests = @(rg --files src/games -g '*.test.mjs'); node --test @gameTests`។
  Warnings ចាស់ CSS `@import` និង Phaser chunk ប្រហែល 1,197 kB នៅមាន។
- Native Fullscreen ពិតបានសាកពី welcome CTA និងផ្ទៀងផ្ទាត់ `:fullscreen`។ ចេញតាមប៊ូតុង/Escape បាន;
  Quest modal នៅបើកដដែលក្រោយ Escape។ CSS fallback សាកដាច់ដោយឡែក; Replay ស្រូវនៅ 1/5 ឆ្លងកាត់ការប្ដូរទាំងពីរ។
- Khmer Quest modal សមក្នុង viewport 390×844។ Landscape 844×390 មាន canvas 674×260,
  គ្មាន horizontal overflow និង held pointer ធ្វើឱ្យតួអង្គដើរ។ នេះជា viewport override/pointer testing;
  មិនអះអាងថាបានសាក Android/iOS, multi-touch ឬ notch ពិតទេ។ API missing/rejection មាន mock tests ដើម។

## English និងខ្មែរ — ៣០ តុលា ២០២៦

### របៀបប្រើ

- ភាសាលំនាំដើមគឺ **English**។ ជ្រើស **English / ខ្មែរ** នៅ Toolbar ឬខាងលើ Dialog/ម៉ឺនុយ;
  ជម្រើសនៅក្នុង Fullscreen wrapper ហើយអាចប្រើពេល Dialogue, Pause ឬ Mini-game កំពុងបើក។
- អត្ថបទ UI, Quest, Dialogue, Journal, Collection, Replay និងស្លាកផែនទីប្ដូរភ្លាមៗ។
  ការប្ដូរភាសារក្សាទីតាំងតួអង្គ ទំព័រសន្ទនា និងជំហាន Mini-game។
- Key ភាសាគឺ `pla-ori:khmer-village:language` ដែលផ្ទុកតែ `en` ឬ `km`។ មិនបញ្ចូលវាទៅ Save ហ្គេមទេ;
  Save key, version 3 និង Quest ទាំង 12 ដដែល។ Reload ប្រើភាសាដែលបានរក្សាទុក។
- Missing/invalid language ឬ storage អានមិនបានត្រឡប់ទៅ English។ បើសរសេរមិនបាន មានសារជូនដំណឹង
  ហើយភាសាដែលជ្រើសនៅប្រើបានក្នុង session បច្ចុប្បន្ន។ Reset ហ្គេមមិនលុបជម្រើសភាសា។
- មុខងារពីរភាសានេះអនុវត្តតែ Khmer Village Adventure; មិនប្ដូរភាសាវេបសាយ ឬហ្គេមផ្សេងទេ។

### រចនាសម្ព័ន្ធសម្រាប់រៀនកូដ

- `languagePreference.js`៖ default/allowlist និង storage fallback; Loading screen ក្នុង `App.jsx` ក៏ប្រើជម្រើសនេះ។
- `language.js`៖ ផ្គុំ catalog និងបកប្រែអត្ថបទសម្រាប់បង្ហាញ។
- `locales/*.en.js`៖ បកប្រែពីអត្ថបទខ្មែរដែលបានសរសេរទុក ទៅ English។ ប្រយោគដែលមានចំនួន ឬឈ្មោះ
  មាន variants ដើម្បីរក្សាលំដាប់ពាក្យ English។ Quest IDs និងទិន្នន័យ Save មិនត្រូវបានបកប្រែ។
- `VillageLanguageProvider.jsx`, `languageContext.js`, `LanguageSelector.jsx`, `Language.css`៖ context និងជម្រើសភាសា។
- `localizeTree.js` បកប្រែ text/accessible labels នៅ React render boundary ដោយរក្សា element types,
  keys, refs និង handlers។ មិនកែ DOM ក្រោយ render ហើយមិន remount Mini-game ពេលប្ដូរភាសា។
  Component ដែលបង្កើតអត្ថបទថ្មីត្រូវប្រើ `useVillageLanguage()` និង `localize(...)` លើ JSX របស់វា;
  អ្នកបន្ថែមអត្ថបទបង្ហាញត្រូវបន្ថែម English catalog និងសាកប្រយោគដែលមាន values ផង។
- `VillageScene.js` ទទួល `language` command ហើយប្ដូរស្លាក Text ដែលមានស្រាប់។ មិនបង្កើត Phaser instance ថ្មី
  និងមិនប្ដូរ world coordinates, collision ឬ camera bounds។

### លទ្ធផលផ្ទៀងផ្ទាត់

- Build/Lint **PASS**; tests **204/204 PASS**: Village 100 (ភាសាថ្មី 11), LAST SURVIVOR 35 និងហ្គេមផ្សេង 69។
  Tests ភាសាពិនិត្យ default, invalid/unavailable storage, key ដាច់ពី Save, អត្ថបទបកប្រែ និង React tree identity។
  Warnings ចាស់ CSS `@import` និង Phaser chunk ធំនៅមាន។
- Browser QA លើ port 5177៖ បើកដំបូង English, ជ្រើសខ្មែរ → Reload រក្សាខ្មែរ។ Mini-game ស្រូវរក្សា 1/5
  ហើយបន្តទៅ 2/5 ក្រោយប្ដូរភាសា និង Pause/Resume; NPC dialogue រក្សាទំព័រ 2/2។ Journal 17 បង្ហាញ English។
- Native Fullscreen ពិតបានផ្ទៀងផ្ទាត់ដោយ `:fullscreen`; CSS fallback បានសាកដាច់ដោយឡែក។
  Language selector នៅប្រើបាន ហើយ Tab focus នៅក្នុង dialog។ Keyboard W/D ធ្វើឱ្យតួអង្គដើរ; canvas 1។
- ក្រោយកែ React key warning បានសាក Character draft និង Mini-game ម្ដងទៀតដោយគ្មាន Console errors/warnings។
  ចេញទៅ `/games` មាន Canvas 0; ចូលវិញ និង Reload មាន Canvas 1 និងភាសាដែលបានរក្សាទុក។
- Viewport 390×844 និង 844×390 មិនមាន horizontal overflow។ ការសាកនេះមិនជំនួស Android/iOS ពិត,
  multi-touch, notch ឬ browser គ្រប់ប្រភេទទេ។

## តួអង្គ សមិទ្ធផល និង Replay — ២៨ តុលា ២០២៦

ការអាប់ដេតនេះរក្សា Quest 12 និង Save v3 ដើម។ មិនមាន dependency ថ្មី។

### របៀបប្រើ

1. ពី Start ឬចុច Escape/Pause ពេលលេង → **តួអង្គរបស់ខ្ញុំ**។ ជ្រើសសក់ខ្លី/សក់ចង និងពណ៌អាវ/ក្រមា។
   Preview គ្រាន់តែជាជម្រើសកំពុងកែ។ **រក្សាទុក** អនុវត្តក្នុង Phaser និង Save; **បោះបង់** ទុករូបរាងចាស់។
2. បើក **សមិទ្ធផល** ដើម្បីមើលលក្ខខណ្ឌ/វឌ្ឍនភាព និងពណ៌រង្វាន់។ មាន 6៖ ជំពូក 1/2/3,
   Quest ទាំង 12, Journal ទាំង 17 និង Replay ទាំង 11។ Journal រួមមានទីតាំងស្រែ/ផ្ទះ/ស្រះ/វត្តសម្រាប់រុករក។
3. បើក **លេងសកម្មភាពម្ដងទៀត**។ Quest ពាក់ព័ន្ធត្រូវបានបញ្ចប់សិន។ ជ្រើសសកម្មភាព → លេង → បញ្ចប់។
   Retry ចាប់ផ្ដើមតែសកម្មភាពនោះ; Exit ពាក់កណ្ដាលមិនកត់ថាបញ្ចប់។ មិនកំណត់ពេល។
   បើកំពុង Pause Mini-game មួយ ត្រូវបញ្ចប់ ឬចាកចេញពីវាសិន មុនជ្រើស Replay ផ្សេង។
4. ក្រោយ Quest 12 អាចបន្តរុករក, Replay, មើលសមិទ្ធផល ឬត្រឡប់ទំព័រដើម។ Journal/Collection នៅមើលបាន។
5. WASD/ព្រួញ ដើរ; E/Space សន្ទនា; Escape ផ្អាក; Tab/Enter ប្រើម៉ឺនុយ។ មានប៊ូតុងចលនាសម្រាប់ Touch។
   ម៉ឺនុយថ្មីប្រើ Fullscreen/CSS fallback ដដែល។ ចេញ Fullscreen តាមប៊ូតុង ឬ Escape;
   CSS **ពង្រីកផ្ទៃលេង** អាចនៅមាន Browser Toolbar។

### រចនាសម្ព័ន្ធសម្រាប់រៀនកូដ

- `profile.js`៖ allowlists សម្លៀកបំពាក់/ពណ៌ និង Replay IDs។
- `progress.js`៖ Save defaults, validation, `getAchievements`, actions `appearance` និង `replay-complete`។
- `CharacterCustomization.jsx/.css`៖ draft ក្នុង React, SVG Preview និង Save/Cancel។
- `VillageScene.js`៖ ទទួល appearance តាម progress command, ប្ដូរ texture 3 frames ហើយលុប frames ចាស់។
  មិនកែ movement, collision, position ឬ world bounds។
- `ProgressMenus.jsx/.css`៖ សមិទ្ធផល និងបញ្ជី Replay ដែលបង្ហាញលក្ខខណ្ឌបើក។
- `LearningActivity.jsx`, `ChapterActivities.jsx`, `HeritageActivities.jsx`៖ Mini-games ដដែលទាំង Quest/Replay។
- `KhmerVillage.jsx`, `ProfileFlow.css`៖ mode/menu return, ephemeral Replay session, notice តែមួយ និង focus។
- `dialogue.js`, `heritageDialogue.js`៖ NPC ទទួលស្គាល់សកម្មភាពដែលបានបញ្ចប់។

លំហូរ៖ React Save → `applyAction` validate → localStorage → command ទៅ Phaser។
សកម្មភាព Replay បញ្ចប់ផ្ញើ `replay-complete`; វាមិនផ្ញើ Quest action ហើយមិនកែ Collection ទេ។

### ភាពឆបគ្នារបស់ Save

Key នៅតែ `pla-ori:khmer-village:v1`, payload version **3**។ បន្ថែម៖

```js
appearance: { style: 'short-hair', shirt: 'cream', scarf: 'red' },
replays: [] // unique IDs of successfully completed replay sessions
```

Save v1/v2/v3 ដែលខ្វះ fields ទាំងនេះនៅតែ valid។ អាន Save មិនសរសេរឡើងវិញភ្លាមៗ។
ការរក្សាទុកធម្មតាបន្ទាប់នឹងបញ្ចូល defaults។ IDs មិនស្គាល់/ពណ៌រង្វាន់មិនទាន់បើកត្រូវបានដោះស្រាយ។
រូបរាងអាចរក្សាទុកមុនចុច Start។ សមិទ្ធផលគណនាពីទិន្នន័យដើម ដូច្នេះមិនមាន timestamp ក្លែងក្លាយ
ឬ notification ច្រើនពេល Load។ កំណែចាស់មិនមាន Replay records ដូច្នេះវាមិនសន្មត់ថាធ្លាប់ Replay ទេ។
Reset ដែលអ្នកបញ្ជាក់ប៉ះតែ key ហ្គេមនេះ; គ្មាន `localStorage.clear()`។

### QA ដាច់ពី Save របស់អ្នក

សម្រាប់អ្នកអភិវឌ្ឍ៖

```powershell
npm run dev -- --host 127.0.0.1 --port 5177 --strictPort
```

បើក `http://127.0.0.1:5177/tests/khmer-village-fixture.html`។ ទំព័រសាកនេះដំណើរការតែ Vite dev
លើ `127.0.0.1` port 5176 ឬ 5177។ ជ្រើស port ដែលខុសពីការលេងរបស់អ្នក។ វាមិនសរសេរលើ Save
ដែលមិនមាន marker របស់ fixture ហើយមិនចូលក្នុង production build។
មាន fixtures ថ្មី, legacy 12 Quest ខ្វះ fields ថ្មី, ជិតបញ្ចប់ Replay និងមុន Quest 12។
ប៊ូតុង Inspect អានតែ Save សាកល្បងដែលមាន marker។ កុំប្ដូរ origin របស់ Save ពិតដើម្បីសាក fixtures។

### លទ្ធផល Update នេះ

- Build/Lint PASS; tests **193/193 PASS**, Khmer Village 89 (ថ្មី 20), LAST SURVIVOR 35, ហ្គេមផ្សេង 69។
- Tests គ្របដណ្ដប់ legacy migration/defaults, appearance allowlist/locked rewards, eligible achievements,
  validation/isolation/dedup សម្រាប់ Replay 11, និង NPC ក្រោយបញ្ចប់។ Storage unavailable/corrupt tests ចាស់នៅជាប់។
- Browser សាក Save ថ្មី, Save/Reload/Cancel រូបរាង និងពណ៌រង្វាន់; legacy 12 Quest/17 Journal បើក 5/6
  សមិទ្ធផលដោយ notices 0។ Fixture ដែលខ្វះ Replay ចុងក្រោយបាន Unlock 6/6; លេងដដែលម្ដងទៀត notices 0។
- Replay ស្វាគមន៍/ក្រមា បានបញ្ចប់; Retry, Pause → Customization → Cancel → Resume រក្សា state។
  ចាកចេញពីស្រមោលនៅ 1/3 មិនកត់ Replay។ Save នៅ Quest 12, Journal 17, Collection indigo/jar/triangles,
  position និង mute ដើម; បន្ថែមតែ replay IDs ដែលបានបញ្ចប់។
- Native Fullscreen ពិតបានសាកលើ wrapper 1536×864 និង CSS fallback ដាច់ដោយឡែក។ ស្រមោលនៅ 1/3
  ដដែលក្រោយ Escape; weaving នៅ 1/3 ក្រោយចេញ fallback។ ម៉ឺនុយថ្មីនៅក្នុង wrapper។
- Mobile viewport 390×844 និង 844×390 មិនមាន horizontal overflow។ ប៊ូតុងចលនាត្រូវបានសាកដោយ held pointer
  និង Keyboard/Enter បានសាក។ នេះជា viewport/pointer simulation មិនមែនទូរសព្ទពិត។
- Quest 12 តាម Dialogue/Mini-game ទូកពិតបើក Ending; Replay/Achievements ត្រឡប់ Ending បាន និង NPC ស្វាគមន៍។
- ចេញទៅ `/games` ទាំង native/fallback៖ canvas 0, fullscreen ចប់ និង scroll styles ស្ដារ។
  ត្រឡប់តាមកាត → Play Now → Continue មាន canvas 1។
- LAST SURVIVOR smoke៖ Play, movement, auto-fire, Pause; 16s / 9 kills / 295 score។ Console errors 0 ក្នុងផ្ទាំងចុងក្រោយ។
- Warnings ចាស់៖ Google Fonts @import នៅ index.css:54, Phaser chunk ~1,197 kB និង plugin timing advisory។

នៅត្រូវសាក Android/iOS ពិត, multi-touch, notch និង browser ផ្សេង។ Native rejection/missing API
ផ្ទៀងផ្ទាត់ដោយ mock tests; មិនបានបង្ខំ browser ពិតឱ្យ reject។ មិនបានវាស់ heap/listener count ក្នុង browser;
cleanup ត្រូវបានពិនិត្យតាមកូដ និងការចេញចូល Route។

### Browser QA បន្ថែម — ២៩ តុលា ២០២៦

- លេង Replay ទាំង **11/11** ចប់តាម UI ពិត ចាប់ពី legacy fixture ដែលគ្មាន Replay records លើ port 5177។
  មិនបានបញ្ចូលលទ្ធផល Replay តាម console ឬកែ runtime state ទេ។
- សាកចម្លើយខុសក្នុង Textiles, កន្សែង 3 ជុំ, ស្រូវ 5 ជំហាន, Weaving, គ្រឿង/ជំហានអន្សម,
  Pottery, ភ្លេង 3 ឧបករណ៍, តួនាទីលើឆាក, ស្រមោល 3 ឈុត និងទូក 6 គោលដៅ។
- ស្រូវនៅ 1/5 រក្សាក្រោយ Pause → Character → Cancel → Resume 3 ជុំ;
  ទូកនៅ 3/6 រក្សាក្រោយ Pause → Achievements → Back → Resume។ Focus នៅក្នុងសកម្មភាពដែលមើលឃើញ។
- Save មាន Replay IDs 11 មិនស្ទួន; Quest 12, Journal 17, items 3, inspected 5, delivered,
  Collection indigo/jar/triangles, position (280, 1050) និង mute ដើមនៅដដែល។
  ទោះជ្រើសពណ៌ coral និងឆ្នាំង/ចំណុចក្នុង Replay ក៏មិនសរសេរជំនួសស្នាដៃដើម។
- Unlock សមិទ្ធផលចុងក្រោយមានសារមួយ។ Reload រក្សា Replay 11/11 ដោយ notice 0 និង canvas 1។
  ចាប់ Replay ពី Pause → Exit → Back ត្រឡប់ Pause និង Focus ទៅ Replay; Resume អាចបើក Journal បាន។
- Build/Lint PASS; tests **193/193 PASS**។ កម្រិតឧបករណ៍ពិត និង browser ផ្សេងខាងលើនៅដដែល។


Khmer Village Adventure ជាហ្គេមរុករក 2D ក្នុងភូមិស្រមៃមួយ ដែលកំពុងត្រៀមចូលឆ្នាំខ្មែរ។
ហ្គេមមានបេសកកម្ម ១២ ក្នុងជំពូក ៣ ការសន្ទនា កំណត់ត្រាចំណេះដឹង បណ្ដុំស្នាដៃ និងចុងបញ្ចប់តាមជំពូក។
ជំពូកទី 1 «ស្គាល់ភូមិ» មាន Quest 1–4; ជំពូកទី 2 «ជីវិត និងសិប្បកម្ម» មាន Quest 5–8; ជំពូកទី 3 «សិល្បៈ និងបេតិកភណ្ឌ» មាន Quest 9–12។
មិនបង្ខំឱ្យរង់ចាំ និងមិនមានកំណត់ពេល; រយៈពេលពិតអាស្រ័យលើល្បឿនអាន។
នេះមិនមែនជាការស្ដារប្រវត្តិសាស្ត្រត្រឹមត្រូវ ឬការបង្ហាញទំនៀមទម្លាប់គ្រប់តំបន់ទេ។

## ដំណើរការ

បើក terminal ក្នុង `E:\Program\pla-ori-gaming`៖

```sh
npm run dev
npm run lint
npm run build
node --test src/games/khmer-village/*.test.mjs
node --test src/games/survival/*.test.mjs
```

បើក `/play/khmer-village` តាម port ដែល Vite បង្ហាញ។
`npm run dev` ជាទូទៅចាប់ផ្ដើមនៅ port 5173; ពិនិត្យ URL ពិតក្នុង terminal។
ការសាកជុំនេះប្រើ port 5175 ដាច់ពី save ចាស់នៅ port 5173។ ប្រើ hostname និង port ដដែលដើម្បីបន្ត save ដដែល។
ទំព័រព័ត៌មាន៖ `/games/khmer-village`; កាតហ្គេមនៅ `/games`។
LAST SURVIVOR នៅ `/play/last-survivor` ដដែល។

បានប្រើ dependencies ដែលដំឡើងស្រាប់៖ React 19.3.1, Vite 8.3.4, Phaser 3.90.0,
React Router 7.18.4 និង lucide-react 1.59.0។ មិនមាន dependency ថ្មី។

## របៀបបញ្ជា

### Fullscreen និងផ្ទៃលេងពង្រីក

- ចុច **ពេញអេក្រង់** ក្នុង toolbar ដើម្បីស្នើ Fullscreen ពី browser។ ហ្គេមមិនចូលដោយស្វ័យប្រវត្តិ។
- ចុច **ចាកចេញពីពេញអេក្រង់** ឬ Escape ដើម្បីចេញ។ Escape ដំបូងសម្រាប់ចេញពីទំហំធំ;
  បន្ទាប់ពីចេញ សូមលែងគ្រាប់ចុច រួចចុចម្ដងទៀតដើម្បី pause ឬបិទសន្ទនា។
- ប៊ូតុងទំហំក៏មាននៅខាងលើ Dialogue, Journal, Collection, Pause, Mini-game និង Ending។
  អាចប្ដូរពាក់កណ្ដាលសកម្មភាពដោយមិនបាត់ជំហាន។
- បើ browser មិនគាំទ្រ ឬបដិសេធ Fullscreen សូមចុច **ពង្រីកផ្ទៃលេង** (រូបព្រួញពង្រីក)
  ដើម្បីប្រើ CSS overlay។ ជម្រើសនេះអាចនៅមាន Browser Toolbar ហើយមិនមែន Native Fullscreen ទេ។
- ពេលពង្រីក ប៊ូតុង **ចាកចេញពីផ្ទៃលេងពង្រីក** និង Escape អាចត្រឡប់ទៅ layout ដើម។
  ការរមូរទំព័រត្រូវបានបិទបណ្ដោះអាសន្ន ប៉ុន្តែសន្ទនា/Journal វែងនៅតែអាចរមូរបាន។
- មិនបង្ខំ orientation; portrait/landscape ប្រើទំហំ viewport និង safe-area។

`KhmerVillage.jsx` រក្សា wrapper ដដែលសម្រាប់ canvas និង React UI។ Navbar/header/footer នៅក្រៅ wrapper។
Modal ទាំងអស់នៅខាងក្នុង wrapper ដោយមិនមាន portal ទៅ body។ `DisplayControls.jsx` ប្រើ context ដើម្បី
បង្ហាញប៊ូតុងដូចគ្នាក្នុង toolbar និង modal ដោយមិន remount mini-game។ `fullscreen.js` គ្រប់គ្រង API,
fullscreenchange, Escape និង scroll restoration។ `Fullscreen.css` រៀបចំផ្ទៃលេងពេញ viewport។
ResizeObserver ដដែលគ្រប់គ្រង Phaser Scale.NONE; window resize ប្រើតែជាជម្រើសជំនួសបើគ្មាន observer។
Fullscreen មិនផ្លាស់ប្ដូរ world coordinates, quest IDs ឬ save schema v3។

វិធីសាក Native Fullscreen ដោយដៃក្នុង Chrome/Edge/Firefox ដែលគាំទ្រ៖

1. បើក `/play/khmer-village`, ចុចបន្ត ហើយចុចពេញអេក្រង់។ ពិនិត្យថា Navbar/Footer បាត់
   ប៉ុន្តែ HUD និងប៊ូតុងនៅមាន។ បើ browser បដិសេធ សាកជម្រើសពង្រីកផ្ទៃលេង។
2. ចូល/ចេញ 3 ដងតាមប៊ូតុង និង Escape; ចុច WASD រួចប្ដូរទំហំ ដើម្បីពិនិត្យថាគ្មានចលនាជាប់។
3. បើក Journal វែង រមូរដល់ចុង និងពិនិត្យប៊ូតុងចាកចេញនៅខាងលើ។
4. ក្នុង mini-game ធ្វើមួយជំហាន → ចូលពេញអេក្រង់ → ចេញ → ពិនិត្យជំហានដដែល។
5. សាក portrait/landscape និង touch លើឧបករណ៍ពិត។ ចេញទៅ `/games`, ចូលវិញ និង Reload ដើម្បីពិនិត្យ save។

API យោង៖ [Fullscreen Standard](https://fullscreen.spec.whatwg.org/) និង
[MDN requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen)។

ការផ្ទៀងផ្ទាត់ Fullscreen ថ្ងៃទី ២៧ តុលា ២០២៦៖

- `npm run lint` និង `npm run build`: PASS។ Build នៅមាន warnings ចាស់អំពី Google Fonts `@import`,
  Phaser chunk ធំ និង plugin timing។
- តេស្តហ្គេមទាំងអស់ **173/173 PASS**៖ Khmer Village **69**, ក្នុងនោះ Fullscreen **13**;
  LAST SURVIVOR **35** និងហ្គេមផ្សេង **69**។ គ្មាន failed/skipped/cancelled។
- Fullscreen tests ប្រើ mock DOM/API ដើម្បីសាក rejection, missing API, fullscreenchange,
  Escape, scroll/style restoration, re-entry, cleanup និង pending request ក្រោយ unmount។
  រួមទាំង browser រមូរមុន fullscreenchange និងការចេញដោយ browser ស្របពេល exit request reject។
  Scroll ត្រូវបានចងចាំមុន request ហើយស្ដារក្រោយ layout; route cleanup បោះបង់ frame ដែលនៅសល់។
- **Native Fullscreen ពិតបានសាក** ក្នុង in-app browser៖ ចូល/ចេញច្រើនដងតាមប៊ូតុង និង Escape;
  `:fullscreen` ផ្គូផ្គង wrapper ហើយ canvas និង React UI នៅក្នុងផ្ទៃ 1536×864។ គ្មាន Mock API ក្នុងការសាកនេះ។
- CSS fallback បានសាកដាច់ដោយឡែក៖ wrapper ពេញ viewport, គ្មាន `:fullscreen`, scroll lock/restore
  និងប៊ូតុងចាកចេញ។ Journal រមូរដល់ scrollTop ប្រហែល 1203px ហើយ exit នៅតែមើលឃើញ។
  Native និង fallback ស្ដារ page scroll ពី 275.2px ទៅ 275.2px វិញ។
- Dialogue, Journal, Collection, Pause, Mini-game និង Ending បានបើកពេលពង្រីក។
  Mini-game ស្រមោលនៅ 1/3 ដដែលក្រោយ native exit → fallback → pause/resume → resize;
  ទូកនៅ 2/6 ដដែលក្រោយ Escape ហើយអាចបន្តក្នុង native រហូតដល់ Ending 12 Quest។
- Viewport 1280×900, 390×844, 320×740 និង 844×390 បានសាក។ Mobile fallback មិនមាន
  horizontal overflow; controls នៅដាច់ពី canvas ហើយប៊ូតុងចលនាចុចជាប់បានដោយ scrollY មិនផ្លាស់ប្ដូរ។
  WASD និង Enter ក្នុង mini-game ដំណើរការ។ Native desktop បានផ្ទៀងផ្ទាត់ក្នុងផ្ទាំងថ្មីគ្មាន viewport override។
- ចេញទៅ `/games` ទាំងពី native និង fallback៖ canvas 0, fullscreen ចប់ និង inline scroll styles ស្អាត។
  ត្រឡប់តាម game card → Play Now មាន canvas 1។ Reload រក្សា 4/4 ទាំង 3 ជំពូក, Journal 14
  និង Collection ក្រមាខៀវ/ក្អមត្រីកោណ ក្នុង save សាកល្បង។
- LAST SURVIVOR smoke test៖ Play, WASD, auto-fire និង Pause; 21 វិនាទីបាន 14 kills និង 430 score។
  Console errors 0 ក្នុងផ្ទាំង Village និង Survivor ដែលបានសាក។
- Browser ដែលគ្មាន API ឬ reject ត្រូវបានសាកដោយ mock tests; មិនបានបង្ខំ browser ពិតឱ្យ reject។
  Android/iOS ពិត, multi-touch, notch, orientation rotation និង browser ផ្សេងនៅត្រូវសាកដោយដៃ។
  Viewport simulation មិនជំនួសឧបករណ៍ពិតទេ។

រត់តេស្តទាំងអស់តាម PowerShell៖

```powershell
$gameTests = rg --files src/games -g '*.test.mjs'
node --test $gameTests
```

### Keyboard និងប៊ូតុងហ្គេម

- WASD ឬ Arrow keys៖ ដើរ; ចលនាទ្រេតមិនលឿនជាងចលនាត្រង់ទេ។
- E ឬ Space៖ និយាយ/មើលវត្ថុដែលនៅជិត។
- Escape ឬ P៖ ផ្អាកពេលដើររុករក។ ប៊ូតុងបន្តអាចប្រើបានក្នុងម៉ឺនុយ។
- ទូរសព្ទ៖ ប៊ូតុងទិសដៅ និងប៊ូតុង «សន្ទនា / មើល»។
- Tab / Shift+Tab / Enter៖ ផ្លាស់ប្តូរ និងជ្រើសប៊ូតុងក្នុងសន្ទនា/ម៉ឺនុយ។
- សកម្មភាពកន្សែង៖ ចុចកន្លែងលេខ ១–៦ ឬប្រើគ្រាប់ចុច 1–6 ក្រោយលាក់កន្សែង។
- សកម្មភាព Quest 5–8៖ ចុចប៊ូតុងដោយ mouse/touch ឬ Tab និង Enter; មិនត្រូវអូសវត្ថុ ឬចុចឱ្យទាន់ពេល។
- ក្នុងសកម្មភាពជំពូកទី 2 មានប៊ូតុង pause, មើលគំរូ, សាកឡើងវិញ និងចាកចេញ។ X ឬ Escape ចាកចេញដោយមិនផ្ដល់រង្វាន់សកម្មភាពមិនទាន់បានបញ្ជាក់។
- ពេលសន្ទនា សកម្មភាព ឬម៉ឺនុយបើក ចលនាត្រូវបានបិទ។

## ដើរតាមបេសកកម្មជំពូកទី 1

1. ចេញពីផ្ទះទៅខាងកើតបន្តិច ជួប **លោកតា សុខ**។ អានសន្ទនា និងជ្រើសពាក្យស្វាគមន៍សមរម្យ។
2. ទៅផ្សារខាងជើង។ ជួប **អ្នកស្រី មាលា** ហើយមើលតាំងបង្ហាញ **ក្រមា** និង **សំពត់** ទាំងពីរ។
   ត្រឡប់ទៅអ្នកលក់ដើម្បីឆ្លើយសំណួរផ្គូផ្គង។
3. ទៅទីធ្លាសហគមន៍ខាងកើត ជួប **បង ចន្ទ**។ អានរហូតចប់ដើម្បីទទួលការងារ។
   រក **ផ្កាតុបតែង** នៅខាងត្បូងទីជួបជុំ, **កន្ត្រក** នៅតាមផ្លូវទៅផ្សារ,
   និង **ក្រណាត់តុបតែង** នៅជិតផ្សារ។ យកទាំងបីទៅប្រគល់បង ចន្ទ។
4. ជួប **ដារ៉ា** ជិតទីជួបជុំ។ អានការណែនាំ រួចលេងសកម្មភាពចាំទីតាំងកន្សែង ៣ ជុំ។
   មើលទីតាំងសិន ចុចលាក់ រួចជ្រើសលេខ។ ចម្លើយខុសអាចសាកឡើងវិញដោយគ្មានពិន័យ។

អានសារបញ្ចប់ជំពូកទី 1 4/4។ ជ្រើស «បន្តជំពូកទី 2» ឬបន្តរុករក មើលស្រះ ស្រែ
និងខាងក្រៅវត្ត។ Save ដែលបាន 4/4 ពីកំណែចាស់អាចបន្តជំពូកទី 2 ដោយមិនលេងឡើងវិញ។

ចុច «បន្ទាប់» ដើម្បីអានបន្ត និងប៊ូតុងចុងក្រោយដើម្បីទទួលវត្ថុ/បញ្ចប់សន្ទនា។
X ឬ Escape បិទសន្ទនាដោយមិនទទួល action ដែលមិនទាន់អានចប់។
ផ្កាយលើផែនទីបង្ហាញគោលដៅបន្ទាប់។ វត្ថុសម្ភារៈមិនអាចប្រមូលស្ទួន។

## ដើរតាមបេសកកម្មជំពូកទី 2

ជ្រើសជំពូកទី 2 ក្រោយបញ្ចប់ Quest 4។ Chapter selector បង្ហាញចំនួន 0/4–4/4
ដាច់ពីជំពូកទី 1។ សញ្ញាផ្កាយ និងព្រួញគោលដៅជួយនាំផ្លូវ។ ទូរសព្ទមានប៊ូតុង
«បញ្ជីបេសកកម្ម និងតម្រុយ»; ការចុចវាបិទចលនារហូតដល់បិទ modal។

1. **Quest 5 — ពីស្រូវទៅអង្ករ**៖ ទៅជួប **អ្នកមីង សុភា** តាមផ្លូវជិតស្រែខាងលិច។
   អានការណែនាំចប់ រួចមើលតាំង **ស្រូវ** និង **អង្ករ** ទាំងពីរ។ ត្រឡប់ទៅកសិករ។
   លំដាប់គំរូក្នុងហ្គេមគឺ **ដាំ និងថែស្រូវ → ច្រូតស្រូវទុំ → បោកបែនស្រូវ → សម្អាត និងសម្ងួត → កិនស្រូវយកអង្ករ**។
   ចម្លើយខុសបង្ហាញការពន្យល់ ហើយអាចសាកម្តងទៀត។ ចុចប៊ូតុងបញ្ចប់ដើម្បីបាន 1/4 និង journal ថ្មី។
2. **Quest 6 — ស្គាល់ការត្បាញក្រមា**៖ ជួប **អ្នកស្រី ស្រីមុំ** នៅជ្រុងសិប្បកម្មខាងកើតផ្សារ។
   អាចមើលគំរូកីតម្បាញក្បែរនោះ។ ជ្រើសពណ៌មាស ខៀវ ឬក្រហមដី ហើយបំពេញលំនាំ
   **សញ្ញាបូក → ការ៉េ → សញ្ញាបូក**។ ចុច «រក្សាក្រមាគំរូ» ដើម្បីបាន 2/4, journal និងក្រមាក្នុង Collection។
3. **Quest 7 — ស្គាល់នំអន្សមចេក**៖ ជួប **អ្នកមីង ចំប៉ី** ខាងជើងទីធ្លាសហគមន៍។
   ជ្រើស **អង្ករដំណើប ចេកទុំ និងសាច់ដូងកោស**។ សាច់ជ្រូកជាស្នូលរបស់អន្សមប្រភេទផ្សេង
   ហើយមិនត្រូវបានជ្រើសសម្រាប់គំរូនេះទេ។ រៀប **ស្លឹកចេក → រាយអង្ករដំណើបលាយដូង → ដាក់ចេក → វេចស្លឹក → ចងនំ**។
   ចុច «ចែកនំជាមួយអ្នកភូមិ» ដើម្បីបាន 3/4, journal និងនំគំរូនៅទីតាំងតាំងបង្ហាញ។ មិនរង់ចាំពេលចម្អិនពិត។
4. **Quest 8 — សិប្បកម្មដីឥដ្ឋ**៖ ជួប **លោកពូ វណ្ណា** តាមផ្លូវខាងលិចទីធ្លាសហគមន៍។
   មានតាំងឆ្នាំង និងក្អមក្បែរតូប។ ជ្រើស **ឆ្នាំង → ចម្អិន** ឬ **ក្អម → ដាក់ទឹក**។
   ជ្រើសលំនាំត្រីកោណ បន្ទាត់ ឬចំណុច រួចចុច «ដាក់ស្នាដៃក្នុងទីជួបជុំ»។
   ទទួលបាន 4/4, journal, ស្នាដៃដីឥដ្ឋ និងឈុតបញ្ចប់ជំពូកទី 2។

ស្នាដៃពី Quest 6 និង 8 បង្ហាញក្នុងប៊ូតុង **ស្នាដៃរបស់អ្នក** និងនៅជ្រុងតាំងបង្ហាញខាងត្បូងទីធ្លាសហគមន៍។
Collection មិនមែនជាកាបូបសម្ភារៈប្រគល់របស់ Quest 3 ទេ។ Quest ថ្មីត្រូវធ្វើតាមលំដាប់;
NPC ផ្សេងនឹងណែនាំឱ្យទៅគោលដៅបច្ចុប្បន្នសិន។ ចុចបញ្ចប់ ឬពិនិត្យដដែលមិនផ្ដល់រង្វាន់ស្ទួន។

សកម្មភាពទាំងនេះជាការកែសម្រួលសម្រាប់សិក្សា។ វិធីកសិកម្ម រូបមន្ត និងសិប្បកម្មពិតអាចខុសគ្នា។
គំរូ + / □ / + និងលំនាំដីឥដ្ឋជាការរចនាថ្មី មិនមែនជាលំនាំប្រពៃណីមានឈ្មោះ ឬវត្ថុសក្ការៈទេ។

## ដើរតាមបេសកកម្មជំពូកទី 3

ក្រោយ Quest 8 ចុច «បន្តជំពូកទី 3» ឬជ្រើសជំពូកទី 3 ក្នុង chapter selector។

1. **Quest 9**៖ ជួប **លោកពូ វិសាល** ខាងត្បូងផ្ទះ។ ផ្គូផ្គង **រនាតឯក → គោះដោយអន្លូង, ស្រឡៃ → ផ្លុំ, ឈឹង → វាយប៉ះគ្នា**។
2. **Quest 10**៖ ជួប **អ្នកស្រី មេត្តា** នៅឆាកខាងត្បូងភូមិ។ ផ្គូផ្គង **កាយវិការ → អ្នករាំ, ពាក្យច្រៀង → អ្នកច្រៀង, ភ្លេងអម → អ្នកភ្លេង**។
3. **Quest 11**៖ ជួប **អ្នកមីង សុរិយា** ខាងត្បូងស្រះ។ អានបរិបទស្បែកធំ រួចជ្រើសបក្សី/ឆ្មាសម្រាប់រឿងប្រឌិតថ្មី៖ **មកដល់សួន → ភ្លៀងធ្លាក់ → មិត្តចែករំលែកម្លប់**។
4. **Quest 12**៖ ជួប **បង តារា** នៅដីខាងកើតស្រះ។ មើលសញ្ញា ប្ដូរទិស និងអុំគំរូទូក៖ **កណ្ដាល → ឆ្វេង → ស្ដាំ → កណ្ដាល → ស្ដាំ → ឆ្វេង**។ គ្មានពេលកំណត់។

ចុចប៊ូតុងបញ្ចប់ទើបរក្សា Quest និង Journal ថ្មីមួយ។ ក្រោយ Quest 12 មានឈុតបញ្ចប់
និងមុំចំណេះដឹងសហគមន៍។ Collection ក្រមា/ដីឥដ្ឋចាស់នៅដដែល។ បុណ្យអុំទូកនៅក្នុង
ការតាំងសិក្សាគឺបរិបទផ្សេងពីចូលឆ្នាំក្នុងរឿងដើម។ គំរូរឿងស្រមោលមិនមែនការសម្ដែងស្បែកធំទេ។

## ពន្យល់កូដសម្រាប់អ្នកចាប់ផ្ដើម

React និង Phaser បែងចែកការងារគ្នា៖

- `../KhmerVillage.jsx`: React បង្ហាញម៉ឺនុយ សន្ទនាខ្មែរ chapter selector បេសកកម្ម កាបូប សៀវភៅ សកម្មភាពកន្សែង និង ending តាមជំពូក។
- `../KhmerVillage.css`: ពណ៌ ទំហំអក្សរ ការបត់បន្ទាត់ និងទម្រង់ទូរសព្ទ។
- `VillageScene.js`: Phaser គូរទេសភាព តួអង្គ សញ្ញាគោលដៅ និងគ្រប់គ្រងចលនា/កាមេរ៉ា។
- `map.js`: ទំហំភូមិ ទីតាំងអ្នកភូមិ/វត្ថុ និងកន្លែងដែលមិនអាចដើរកាត់។
- `dialogue.js`: សន្ទនាតាមមនុស្ស និងដំណាក់កាលបេសកកម្ម។
- `progress.js`: ច្បាប់បេសកកម្ម និងការត្រួតពិនិត្យស្ថានភាព។ មិនពឹងផ្អែកលើ React ឬ Phaser។
- `activities.js`: `createActivity()`, `activityReducer()`, `toActivityResult()` និង `validateActivityResult()` គ្រប់គ្រង Quest 5–8 ដោយមិនពឹងលើ UI។
- `ChapterActivities.jsx`, `ChapterActivities.css`: ប៊ូតុង គំរូ រូប SVG ការពន្យល់ និងការបង្ហាញសកម្មភាពទាំងបួន។
- `heritageActivities.js`: ច្បាប់ និងការផ្ទៀងផ្ទាត់លទ្ធផល Quest 9–12; `HeritageActivities.jsx`/`.css` បង្ហាញសកម្មភាព និងរូប SVG។
- `heritageDialogue.js`: សន្ទនា និងតម្រុយរបស់ NPC ជំពូកទី 3។
- `Collection.jsx`: គូរស្នាដៃដែលបានរក្សាទុកតាមពណ៌ ទម្រង់ និងលំនាំ។
- `storage.js`: អាន/រក្សាទុក និងត្រួតពិនិត្យ localStorage។
- `audio.js`: សំឡេងខ្លីដែលបង្កើតដោយ Web Audio។
- `village-cover.svg`: រូបគម្របក្នុងបណ្ដុំហ្គេម។
- `CULTURAL_SOURCES.md`: URL, ចំណុចគាំទ្រ និងកម្រិតការផ្ទៀងផ្ទាត់មាតិកាជំពូកទី 2។

ឧទាហរណ៍លំហូរ៖ អ្នកចុច E → Scene ផ្ញើ `village:interact` ជាមួយ id → React ទទួលសន្ទនា
ពី `getDialogue()` → អ្នកអានចប់ → `applyAction()` ធ្វើបច្ចុប្បន្នភាពបេសកកម្ម → React
រក្សាទុក ហើយផ្ញើ `village:command` ទៅ Scene ដើម្បីលាក់វត្ថុដែលបានប្រមូល ឬតុបតែងទីជួបជុំ។

Quest ថ្មីប្រើ ID ថេរ `rice-cycle`, `weaving`, `ansom`, `pottery`។ `CHAPTERS` និង
`getChapterSummary()` បែងចែកចំនួន quest តាមជំពូក; `getObjective()` ផ្ដល់តម្រុយ និង `targetId`។
សកម្មភាពបញ្ចប់ផ្ញើ `{ type, result }` ទៅ `applyAction()` ដែលពិនិត្យលំដាប់ និងលទ្ធផលមុនផ្ដល់រង្វាន់។
React ផ្ញើ progress និង `targetId` ទៅ Scene; Scene គូរ Collection ដដែលនៅទីជួបជុំ។

ទម្រង់ Collection ក្នុង save៖

```js
collection: {
  weaving: { palette: 'indigo' }, // gold | indigo | coral
  pottery: { shape: 'jar', pattern: 'dots' }, // pot | jar; triangles | lines | dots
}
```

មាន NPC ថ្មី `farmer`, `weaver`, `cook`, `potter` និងតាំងបង្ហាញ
`paddy-display`, `rice-display`, `loom-display`, `pot-display`, `jar-display`, `craft-showcase`។
ទីតាំងថ្មីនៅក្នុង world 1800×1400 ដដែល; មិនបន្ថែម obstacles លើផ្លូវចាស់។

ដើម្បីកែសន្ទនា កែ `pages` ក្នុង `dialogue.js`។ កុំប្ដូរ id ដោយគ្មានការកែ map និង progress ជាមួយគ្នា។
ដើម្បីកែផែនទី កែ `INTERACTIONS` / `OBSTACLES` ក្នុង `map.js` និងទម្រង់ដែលគូរក្នុង Scene។
តេស្ត map ជួយពិនិត្យថាទីតាំងនីមួយៗនៅតែអាចទៅដល់។

## ការរក្សាទុក និង lifecycle

ប្រើ key ចាស់ដដែល៖ `pla-ori:khmer-village:v1` ប៉ុន្តែ payload ថ្មីជា **version 3**។
រក្សាទុកបេសកកម្ម chapter, inventory, journal, collection, ទីតាំងតួអង្គ និងការកំណត់សំឡេង។
`normalizeProgress()` ទទួល version 1, 2 និង 3។ Save ចាស់ពាក់កណ្ដាល Quest 1–4 រក្សា
ដំណាក់កាល inventory, journal, position និង mute។ Save 4/4 នៅជំពូកទី 1 4/4 ដដែល
ហើយអាចជ្រើសជំពូកទី 2។ Save v2 ដែលបាន Quest 8 អាចបន្តជំពូកទី 3 ដោយរក្សា Collection និងការកំណត់ចាស់។ Fields ថ្មីមាន defaults; ការអាន save មិនសរសេរជំនួសវាទេ។
ការរក្សាទុកបន្ទាប់នឹងសរសេរ payload version 3។ កំណែផ្សេង/JSON ខូចត្រូវបានបដិសេធ;
ទិន្នន័យមិនស្របលំដាប់ត្រូវបានកែឱ្យស្របលំដាប់។ ទីតាំងមិនសុវត្ថិភាពត្រឡប់ទៅផ្ទះ។

រក្សាទុកក្រោយសកម្មភាពសំខាន់ៗ ពេល pause/unmount និងប្រហែលរាល់ 2 វិនាទីពេលទីតាំងផ្លាស់ប្ដូរ។
មិនសរសេរ localStorage រាល់ frame។ Mini-game ដែលកំពុងធ្វើនៅតែក្នុង memory ពេល pause;
resume បន្តពីជំហានដដែល។ Exit ឬ reload មិនផ្ដល់ quest ហើយសកម្មភាពនោះចាប់ផ្ដើមឡើងវិញ។
Quest ដែលបានបញ្ជាក់បញ្ចប់ និង Collection ត្រូវបានរក្សា។
Reset ត្រូវការបញ្ជាក់ក្នុងម៉ឺនុយ និងប៉ះពាល់តែ key នេះ។
បើ localStorage ត្រូវបានបិទ ហ្គេមនៅលេងបាន ហើយ UI បង្ហាញថាមិនអាចរក្សាទុក។

React បង្កើត Phaser ក្រោយ animation frame ដើម្បីការពារ StrictMode trial mount។
ពេល unmount វាបិទ audio, observers, listeners និង game instance។
ពេល resume សកម្មភាពដែលនៅ mounted ប៉ុន្តែបានលាក់ React ប្រើ animation frame ដើម្បីផ្ដល់
keyboard focus ទៅប៊ូតុងក្នុង modal ដែលបង្ហាញវិញ។ Frame នេះត្រូវបាន cancel ពេល transition/unmount។
ResizeObserver គ្រប់គ្រងទំហំដោយ Phaser Scale.NONE និងរំលងទំហំតូចជាង 2px ដើម្បីចៀសវាង WebGL target ទទេ។
បាត់ focus ឬប្ដូរ tab នឹងផ្អាក និងត្រូវការបន្តដោយអ្នកលេង។
មិនមាន backend, login, ការបង់ប្រាក់ ឬ leaderboard។

## សិល្បៈ សំឡេង និងអក្សរ

រូបភូមិ តួអង្គ វត្ថុ និងគម្របជារូបដើមដែលគូរជា code/SVG សម្រាប់ហ្គេមនេះ។
សំឡេងជាសំឡេង synthesized ខ្លីៗ មិនអះអាងថាជាតន្ត្រីប្រពៃណីខ្មែរទេ។
គ្មានរូប ឬសំឡេងពីសេវាខាងក្រៅដែលត្រូវទាញយកពេលលេង។

គម្រោងមិនមាន Khmer font ជាឯកសារមូលដ្ឋាន។ CSS ប្រើ font stack:
`Noto Sans Khmer`, `Khmer OS Battambang`, `Leelawadee UI`, `Khmer UI`, `sans-serif`។
បើឧបករណ៍មិនមានអក្សរខ្មែរ ត្រូវដំឡើង Khmer-capable font ឬបន្ថែម Noto Sans Khmer ដែលមាន
អាជ្ញាប័ណ្ណត្រឹមត្រូវជាឯកសារ local និងភ្ជាប់តាម `@font-face`។ មិនមាន network font ថ្មី។

## ប្រភពវប្បធម៌

ជំពូកទី 3៖ [`CULTURAL_SOURCES_CHAPTER3.md`](CULTURAL_SOURCES_CHAPTER3.md) កត់ប្រភព KCDI, MCFA និង AKP ដែលបានអាន ព្រមទាំងកម្រិតចូលប្រើ UNESCO។


ជំពូកទី 2 មានកំណត់ត្រាលម្អិតក្នុង [`CULTURAL_SOURCES.md`](CULTURAL_SOURCES.md)
ដែលបានផ្ទៀងផ្ទាត់ថ្ងៃទី ២៥ តុលា ២០២៦៖ CARDI/MAFF និង FAO សម្រាប់ស្រូវ,
UNESCO និង V&A សម្រាប់ក្រមា/គោលការណ៍ខ្សែត្បាញ, AMS Khmer Civilization សម្រាប់អន្សមចេក,
University of Cambodia និង Tourism Cambodia សម្រាប់សិប្បកម្មដីឥដ្ឋ។
កំណត់ត្រាបែងចែកប្រភពដែលបានបើកអានពី search excerpts ឬទំព័រដែលបើកមិនបាន។
មិនបានធ្វើ field interview; សកម្មភាពក្នុងហ្គេមមិនជំនួសការបង្រៀនជំនាញពេញលេញទេ។

ប្រភពជំពូកទី 1 ខាងក្រោមបានពិនិត្យថ្ងៃទី ២៤ តុលា ២០២៦។ អត្ថបទក្នុងហ្គេមសរសេរថ្មីដោយប្រើពាក្យទូទៅ និងខ្លី។

- **សំពះ** — [Ministry of Tourism: Chumreap Suor](https://mail.tourismcambodia.org/public/blog/about-cambodia/chumreap-suor).
  ប្រើព័ត៌មានអំពីការផ្គុំបាតដៃ និងការស្វាគមន៍ដោយគោរពពីអត្ថបទដែល search engine បាន index។
  ការបើកទំព័រផ្ទាល់ត្រឡប់ 502 នៅពេលពិនិត្យ។ មិនបង្រៀនកម្ពស់ដៃជាក្បួនសកលទេ។
- **ក្រមា** — [UNESCO: Cultural practices and expressions linked to Krama](https://ich.unesco.org/en/RL/cultural-practices-and-expressions-linked-to-krama-a-traditional-woven-textile-in-cambodia-02115).
  Search-indexed nomination description បញ្ជាក់ក្រណាត់ត្បាញ លំនាំក្រឡា និងការប្រើប្រាស់ជាច្រើន។
  ទំព័រផ្ទាល់មាន browser verification; មិនបានឆ្លងកាត់វា។
- **សំពត់** — [National Museum of Cambodia: Devi](https://nmc.gov.kh/index.php/post-formats/stone/94-devi).
  បានអានការពណ៌នាសំពត់ជាសម្លៀកបំពាក់ផ្នែកខាងក្រោម។ រូបរាងជាក់លាក់ក្នុងសារមន្ទីរមិនត្រូវបានចម្លង
  ឬចាត់ទុកជារូបរាងសំពត់គ្រប់ប្រភេទទេ។
- **ចូលឆ្នាំខ្មែរ** — [Agence Kampuchea Presse: Khmer Traditional New Year Celebrations Kick Off](https://akp.gov.kh/post/detail/367694).
  បានអានព័ត៌មានអំពីការជួបជុំគ្រួសារ សហគមន៍ និងល្បែងប្រជាប្រិយ។ បេសកកម្មប្រមូលវត្ថុជារឿងប្រឌិត។
- **លាក់កន្សែង** — [AMS Central: លាក់កន្សែង](https://central.ams.com.kh/detail/1088194).
  បានអានការអង្គុយជារង្វង់ និងការលាក់កន្សែងពីក្រោយអ្នកលេង។ សកម្មភាពចងចាំក្នុងហ្គេមជាការកែសម្រួល
  សម្រាប់រៀន; មិនចម្លងក្បួនទាំងមូល ការដេញ ឬការដាក់ទណ្ឌកម្ម។
- [MoEYS Sala Digital: ល្បែង លាក់កន្សែង](https://sala.moeys.gov.kh/kh/contents/6614f0eab02e47aeaff18f89)
  ជាធនធានបន្ថែមដែលរកឃើញក្នុង search index; មិនបានប្រើវីដេអូជាភស្តុតាងដែលបានមើលរួចទេ។

សូមឱ្យគ្រូ ឬអ្នកជំនាញវប្បធម៌ខ្មែរពិនិត្យភាសា និងបរិបទមុនប្រើជាមេរៀនផ្លូវការ។
មិនមានសកម្មភាពសាសនាដែលត្រូវធ្វើ មិនប្រមូលវត្ថុសក្ការៈ និងមិនអះអាងវិញ្ញាបនបត្រ។

## ការផ្ទៀងផ្ទាត់ និងកម្រិត

បានពិនិត្យថ្ងៃទី **២៦ តុលា ២០២៦**៖

- `npm run lint`: PASS, exit 0, គ្មាន diagnostics; `npm run build`: PASS, exit 0។
- `node --test src/games/khmer-village/*.test.mjs`: **41/41 PASS**, គ្មាន failed/skipped/cancelled។
  ពិនិត្យលំដាប់ Quest 1–8, chapter unlock/counts, រង្វាន់មិនស្ទួន, mini-game exit និងចម្លើយខុស,
  migration ពី save v1 ពាក់កណ្ដាល និង 4/4, collection ក្រោយ reload, storage ខូច/បិទ,
  mute/audio lifecycle, reset ដាច់ពីហ្គេមផ្សេង និងផ្លូវទៅដល់ interaction ទាំង **23** កន្លែង។
- `node --test src/games/survival/*.test.mjs`: **35/35 PASS**, គ្មាន failed/skipped/cancelled។
  ពិនិត្យ movement/combat, damage/invulnerability, pickups, caps, pause/restart, storage និង audio របស់ LAST SURVIVOR។
- Browser បាន load save ជំពូកទី 1 4/4 និងជំពូកទី 2 0/4។ Quest 5 បានសាកចម្លើយខុស,
  Enter ជ្រើសជំហាន, pause/resume រក្សា 1/5, exit ទុក quest 0/4, reload ពាក់កណ្ដាលទៅ 0/5,
  ហើយបំពេញ 5 ជំហានបានជំពូកទី 2 1/4 និង journal 7 entries ក្នុង save សាកល្បង។
- Quest 6 browser៖ សន្ទនា 3 ទំព័រ; ជ្រើសរង្វង់ខុសបានការណែនាំ; ជ្រើសពណ៌ខៀវ និង
  + / □ / + តាម Enter បាន 3/3។ រក្សាក្រមាបានជំពូកទី 2 2/4 និង Collection ពណ៌ខៀវ 1/2។
- Quest 7 browser៖ សន្ទនា 3 ទំព័រ; ជ្រើសសាច់ជ្រូកបានការពន្យល់ខុសពីអន្សមចេក;
  ជ្រើសអង្ករដំណើប/ចេក/ដូង និងរៀបការវេច 5 ជំហាន។ ចែកនំបានជំពូកទី 2 3/4 និង journal 9 entries។
- Viewport 390×844៖ mini-game modal អានបាន និងរមូរបាន; mobile quest list បង្ហាញទាំង 4 ជួរ
  ដោយ Quest 5–6 បានបញ្ចប់, Quest 7 កំពុងធ្វើ និង Quest 8 មិនទាន់បើក នៅពេលសាកក្រោយ Quest 6។
- Quest 8 browser៖ សន្ទនា 3 ទំព័រ; ជ្រើសក្អម និងចម្លើយ «ចម្អិន» ខុសបានតម្រុយ;
  ជ្រើស «ដាក់ទឹក» និងលំនាំត្រីកោណ រួចដាក់ស្នាដៃបានជំពូកទី 2 4/4, Collection 2/2,
  journal 10 entries និង ending ជំពូកទី 2។ បើក Collection ពី ending ឃើញក្រមាពណ៌ខៀវ និងក្អមត្រីកោណ។
- Reload រក្សា Chapter 2 4/4, Collection 2/2 ជាក្រមាពណ៌ខៀវ/ក្អមត្រីកោណ, journal 10 entries,
  mute និងទីតាំង។ Chapter selector ប្ដូរទៅជំពូកទី 1 4/4 ហើយត្រឡប់ជំពូកទី 2 នៅ 4/4។
- Viewport 320×740៖ quest list មើលឃើញ និងគ្មាន horizontal overflow (`scrollWidth` 320)។
  Viewport 844×390៖ controls នៅជាប់ផែនទី; ចុចព្រួញស្ដាំជាប់ 700 ms ធ្វើឱ្យដើរ ដោយ `scrollY` មិនផ្លាស់ប្ដូរ។
- បានទៅ `craft-showcase`, អានសន្ទនា 2 ទំព័រ និងមើលឃើញក្រមា ក្អម និងនំនៅតុក្នុង Scene។
- ចេញតាម `/games` មាន canvas 0; ត្រឡប់តាមទំព័រព័ត៌មាន និង Play Now មាន canvas 1 និង 4/4 ដដែល។
  Console errors: `[]` ក្នុង walkthrough នេះ។
- LAST SURVIVOR browser smoke test៖ `/play/last-survivor` ចាប់ផ្ដើមបាន ដើរ WASD និងបាញ់ស្វ័យប្រវត្តិ;
  6 វិនាទីបាន 2 kills/90 score ហើយ pause ដំណើរការ។ មិនបានលេងរហូតដល់ game over ក្នុងការសាកថ្មីនេះទេ។
- ការសាកថ្មីប្រើ `http://127.0.0.1:5175` ដាច់ពី save របស់អ្នកនៅ port 5173។
- ក្រោយកែ focus បានលេង Quest 1–4 ថ្មីពី 0/4 នៅ `http://localhost:5175`៖ សំពះ, តាំងក្រមា/សំពត់,
  ប្រមូល/ប្រគល់វត្ថុ 3 មុខ និងកន្សែងដោយ keyboard 3/6/2 រហូតដល់ ending 4/4។ ចុចបន្តជំពូកទី 2,
  ជួបកសិករ និងពិនិត្យតាំងស្រូវ/អង្កររួចអាចចាប់ផ្ដើម Quest 5។ Hostname នេះមាន save ដាច់ពី `127.0.0.1`។
- Focus retest PASS៖ Quest 5 ធ្វើ 1/5 → pause → resume រក្សាជំហាន និង focus នៅប៊ូតុងផ្អាកក្នុង modal។
  Tab ទៅប៊ូតុងបិទក្នុង modal ដដែល; Retry ត្រឡប់ 0/5 ដោយមិនផ្ដល់ quest ឬរង្វាន់។

កំណត់ត្រា browser ជំពូកទី 1 ពីថ្ងៃទី **២៥ តុលា ២០២៦** (រក្សាទុកជាលទ្ធផលជុំមុន)៖

- Browser walkthrough ចាប់ពី 0/4 រហូតដល់ ending 4/4 បានជោគជ័យ៖
  សំពះ → តាំងក្រមា/សំពត់ និងសំណួរ → ប្រមូល/ប្រគល់វត្ថុទាំងបី → កន្សែង 3 ជុំ។
  បានសាកចម្លើយខុស និងសាកឡើងវិញ, WASD/ព្រួញ, keyboard 1–6 និងការជ្រើសតាមប៊ូតុង។
- Reload រក្សា 4/4, journal, ទីតាំង និង mute។ Pause/resume និងការចុច Escape ជាប់
  ដំណើរការ។ Reset មានការបញ្ជាក់ និងការបោះបង់; បញ្ជាក់ reset ត្រឡប់ទៅ 0/4។
- បានពិនិត្យ viewport 1280×900, 390×844, 320×740 និង 844×390។
  ប៊ូតុងចលនាដែលចុចជាប់ធ្វើឱ្យតួអង្គដើរ ដោយ scroll position មិនផ្លាស់ប្តូរ។
  ទម្រង់ផ្ដេកដាក់ប៊ូតុងជាប់ផែនទី; សន្ទនាវែងអាចរមូរក្នុង modal។
- ចេញទៅ `/games` មាន canvas 0; ត្រឡប់តាមកាត និង Play មាន canvas 1។
  មិនមាន console error ក្នុង walkthrough។ `/play/last-survivor` នៅបើកបាន។
- ការសាកល្បងថ្មី/reset ប្រើ origin បណ្ដោះអាសន្ន `http://127.0.0.1:5174`
  ដើម្បីមិនប៉ះពាល់ save ដែលមានស្រាប់នៅ port 5173។ Port ឬ hostname ខុសគ្នាមាន save ផ្សេងគ្នា។

Build នៅមាន warning ដែលមានស្រាប់៖ Google Fonts `@import` នៅ `src/index.css:54`
មិននៅមុន CSS ផ្សេងទៀត និង shared Phaser chunk ប្រហែល 1,197 kB ធំជាង 500 kB។
Build ថ្មីក៏បង្ហាញ plugin timing advisory; command នៅបញ្ចប់ដោយ exit 0។
មិនមានការកែ dependency ឬបន្ថែម font ពី network សម្រាប់ហ្គេមនេះ។

មិនទាន់បានសាកល្បង multi-touch លើទូរសព្ទពិត ឬវាស់ performance លើឧបករណ៍ខ្សោយទេ។
Viewport និង pointer testing មិនជំនួសការសាកល្បងលើ Android/iOS ពិតទេ។
Auto-pause ពេល tab បាត់ visibility បានអនុវត្តក្នុងកូដ ប៉ុន្តែមិនបានបង្ខំ visibility change
ពិតក្នុង browser automation នេះ។ ការបើក background tab តាម tool មិនបានបង្កើត `visibilitychange`
ដូច្នេះត្រូវសាកដោយប្ដូរ tab ផ្ទាល់ពេលដើរ និងពេលនៅក្នុង mini-game ហើយ resume ដោយអ្នកលេង។
សំឡេងមាន unit tests និងការរក្សា mute ត្រូវបានសាកក្នុង browser; គុណភាពសំឡេងត្រូវស្ដាប់លើឧបករណ៍ពិត។
រយៈពេលលេងជំពូកទាំងបី និងការយល់របស់អ្នកចាប់ផ្ដើមត្រូវការសាកល្បងជាមួយអ្នកលេងពិត។
ក្រោយកែ logic សូមរត់ build/lint/tests និងដើរតាមបេសកកម្មម្តងទៀត។

## លទ្ធផលជំពូកទី 3 — ២៧ តុលា ២០២៦

Quest 9–12 បានអនុវត្ត និងលេងចប់ក្នុង browser ពី save ចាស់ 8 Quest។

- Village tests **56/56 PASS**, survival tests **35/35 PASS**, lint/build **PASS**។
- Browser៖ ចម្លើយខុស, Retry, Exit, keyboard, pause/resume, reload ពាក់កណ្ដាល និងក្រោយបញ្ចប់បានសាក។
- Save ក្រោយ reload មាន 4/4 ទាំង 3 ជំពូក និង Journal ថ្មី 4 entries; Collection និង mute ចាស់នៅដដែល។
- បន្ថែម 5 interactions: `musician`, `dance-guide`, `storyteller`, `boat-guide`, `heritage-showcase`។ Map tests ផ្ទៀងផ្ទាត់ទាំង 28 កន្លែង។
- កែ keyboard focus នៅពេលទៅដល់គែមទូក; focus បន្តនៅ «អុំរួមគ្នា»។
- កែ resize ownership ដើម្បីចៀសវាង WebGL framebuffer ទទេ។ Browser ថ្មីក្រោយកែមាន errors 0 ពេលប្ដូរ 4 viewport និងចេញចូល route។ Canvas 0 ពេលចេញ, 1 ពេលត្រឡប់។
- Viewport/pointer tests នៅ 1280×900, 390×844, 320×740, 844×390; គ្មាន horizontal overflow។

ការកំណត់លើឧបករណ៍ពិត និង visibility ខាងលើនៅតែអនុវត្ត។ លទ្ធផល 41 tests និង 23 interactions
នៅផ្នែកជុំមុនជាប្រវត្តិ; ចំនួនបច្ចុប្បន្នគឺ 56 tests និង 28 interactions។
មើលកំណត់ត្រាលម្អិតក្នុង [`GAME_PROGRESS.md`](../../../GAME_PROGRESS.md)។
