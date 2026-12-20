# કંકોત્રી સ્ટુડિયો (wedding)

React app. Server, database કે paid API નથી. બધું browser ના IndexedDB માં સચવાય છે.

## ચલાવવા
    npm install
    npm run dev

## Vercel પર મૂકવા
1. આ folder GitHub repo માં push કરો.
2. vercel.com > Add New Project > repo પસંદ કરો. Framework: Vite (આપમેળે ઓળખાય છે).
3. Deploy. Vercel નો free plan ફક્ત personal વપરાશ માટે છે.

## Photo સાથે ની web કંકોત્રી
"Backup" થી JSON file download કરો, `public/kankotri/nikita.json` જેવા અંગ્રેજી નામે મૂકો, deploy કરો.
Link: `https://<site>/#k=nikita` (નામ સાથે: `&to=...`). આ link જેને મળે તે બધા જોઈ શકે.

## Code
- `src/data.js` વિગત, થીમ, પેજ ના બ્લોક
- `src/render.js` canvas renderer અને animation
- `src/exporters.js` PDF, image, video, સંગીત
- `src/Editor.jsx`, `src/Bulk.jsx`, `src/WebView.jsx`
- `public/themes/` theme ના SVG

## નવું
- થીમ પર click: રંગ, font, લખાણ ની જગ્યા, ભગવાન નું ચિત્ર, animation બદલો.
- "+ મારી image થી નવી થીમ": પોતાની ઊભી (9:16) image.
- વિગત માં "+ લખાણ વિગત" / "+ તારીખ" થી નવી વિગત.
- "આ નામ ની PDF": એક નામ, સીધી PDF. Excel થી ઘણા નામ: ZIP.

## પોતાની images, font અને થીમ
- **Images** ખાનું: ગણપતિ, માતાજી, શરણાઈ, ફૂલ વગેરે upload કરો, પછી એક પેજ કે બધા પેજ પર મૂકો. પેજ પર click કરી ખેંચો, નાની-મોટી કરો, ફેરવો.
- **Font** ખાનું: મથાળું, નામ, પેટા મથાળું અને સાદું લખાણ, દરેક નો font અને સાઈઝ અલગ. પોતાનો .ttf / .otf પણ upload થાય.
- **થીમ save કરો**: images, font, રંગ અને animation નવી થીમ તરીકે સચવાય.

## સંગીત
અંદર ના સૂર આપણા પોતાના છે. બીજું ગીત મૂકવું હોય તો "મારું ગીત upload" વાપરો. ફિલ્મી ગીત પર હક બીજા નો હોય છે: વેચવા ના video માં છૂટ વાળું (royalty free) ગીત જ મૂકો.

## Data
દરેક browser અને દરેક site નો data અલગ છે. computer (localhost) ની કંકોત્રી live site પર લાવવા
"Backup" લો અને live site પર "Backup ખોલો" કરો.

`kankotri/` માં theme art બનાવવાના Python script છે (app ચલાવવા જરૂરી નથી).

## વિડિયો ની style
પાના ફરે, Phone માં scroll, 3D કવર ખૂલે. જમણી બાજુ પસંદ કરી "▶ પહેલા જોઈ લો" થી જુઓ.
