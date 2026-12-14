# Sabled Core 1.0.0

2026-12-14-нд npm дээрх тогтвортой хувилбар **0.9.10** байна. 1.0.0 нь бэлтгэл шатанд байна. Өмнөх хувилбаруудын өөрчлөлтийг [CHANGELOG](packages/sabled/CHANGELOG.md), цаашдын саналыг [1.x төлөвлөгөө](ROADMAP-1.x.md) болон [Pro судалгаа](research/sabled-pro.md)-аас харна.

## 1.x нийцлийн амлалт

1.x цувралд хэрэглэгчийн кодын нийцлийг алдагдуулахгүй. Patch хувилбарт алдаа засна. Minor хувилбарт өмнөх кодтой нийцэх боломж нэмнэ. Нэр хасах, солих, callback-ийн утга эсвэл анхны төлвийг нийцэл алдагдахаар өөрчлөх бол дараагийн major хувилбарт оруулна. Хасах API-г дор хаяж нэг minor хувилбарын турш `@deprecated` гэж тэмдэглэж, орлуулах нэр болон жишээг баримтжуулна.

## Хэрэгжсэн ажил

- [x] 182 компонентын TSX жишээ, Монгол болон Англи хэлээр баримтжуулсан 324 хуудас.
- [x] [Нийтийн API бүртгэл](packages/sabled/API.md) дотор импортын зам, runtime экспорт, TypeScript төрөл болон CSS хувьсагчдыг ялгаж жагсаасан. [API snapshot](packages/sabled/public-api.txt) нь prop, callback, анхны утга болон төрлийн өөрчлөлтийг шалгана.
- [x] [Versioning](apps/docs/src/pages/Versioning.tsx) хуудсанд 0.9 → 1.0 заавар, өмнөх 0.x нэршлүүдийн хүснэгт бий. Хуучин /migration болон /mn/migration хаягийг шилжүүлсэн.
- [x] Modal, Drawer, Confirm зэрэг давхар цонхны фокус, Escape, хаах хөдөлгөөн, NumberInput-ийн удаан даралтын засварууд 0.9.10-д орсон.
- [x] Нэг компонент ашиглах үеийн хэмжээ, үндсэн ESM, CJS болон hooks зэрэг нийт 42 төсвийг size-limit шалгана. Нийт багц бүрийн дээд хэмжээ 146 kB. Хэмжээг minify болон Brotli шахалтын дараа харьцуулна.
- [x] `npx sabled skill` командаар тухайн багцтай тохирох офлайн лавлахыг суулгана.

## 1.0.0 гаргахын өмнө

1. [ ] API бүртгэлийг тогтворжуулах хувилбартай тулган хянаж, өөрчлөлт бүрийн нийцлийг батална. 0.9 хэрэглэгчдээс заавал нэр солих өөрчлөлт одоогоор төлөвлөөгүй.
2. [ ] `npm run audit:components` ажиллуулж [харагдацын шалгалтад](research/sabled-1.0-review.md) үлдсэн жижиг touch target, нуугдсан input болон эцэг элементийн хөдөлгөөнийг гар утасны бодит төхөөрөмжид шалгана.
3. [ ] Release candidate дээр React 18/19, SSR, Vite, Next.js, Chromium, Firefox, WebKit, light/dark, keyboard болон reduced motion шалгалтыг нэг commit дээр бүрэн давна.
4. [ ] npm архивыг цэвэр төсөлд суулгаж импортын зам бүр, TypeScript declaration, CSS, skill болон хувилбар шилжүүлэх зааврыг туршина.
5. [ ] CHANGELOG, npm хувилбар, Git tag, GitHub Release, docs болон skill-ийн хувилбарыг тулгана. Нийтлэх шийдвэрийн дараа 1.0.0-ийг гаргана.

## Хөгжүүлэгчийн шалгалт

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run size
npm run build -w sabled-docs
npm run check:api
npm run check:examples
npx playwright install chromium firefox webkit
npm run check:compat
npm run check:browser-examples
npm run e2e
```

API-г зориудаар өөрчилсөн бол docs build-ийн дараа `npm run check:api -- --update` ажиллуулж, хоёр бүртгэлийн diff-ийг хамтад нь хянана. Төсөв хэтэрвэл эхлээд өөрчлөлт оруулсан импорт, CSS болон хамаарлыг хэмжинэ.
