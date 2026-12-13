# KAVÉ Café
More than coffee. A little piece of you.
React + React Router + Vite. Plain CSS (koi UI library nahi).

## Chalane ke liye
    npm install
    npm run dev
Phir browser mein jo link aaye (usually http://localhost:5173) kholein.
Phone par dekhne ke liye: `npm run dev -- --host` chalayein aur "Network" wala link phone mein kholein (same Wi-Fi).

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Owner | owner@kave.cafe | owner123 |
| Staff | admin@kave.cafe | admin123 |
| Customer | Register page se banayein | |

## Kya kahan badlein
- `src/config.js`: café ka naam, address, phone, Instagram, QR link
- `src/data/menu.js`: drinks aur prices (Admin > Menu se bhi)
- `src/data/content.js`: moods, quotes, fortunes, playlists
- `src/index.css`: colours (sabse upar)
- `public/photos/`: apni photos (wahan README dekhein)

## Structure
src/pages · src/components · src/admin · src/services · src/data · src/utils

## Features
Mood menu + customisation, cart and order status, anonymous Feelings Wall with moderation, featured story, Cup Studio with QR,
mood cards, coffee fortune, gift card, happiness box, loyalty stamps, playlists, future letters, reviews, gallery, contact,
owner/staff dashboard, dark mode.

## Limitation (viva ke liye)
Data browser ke localStorage mein save hota hai, isliye har phone/laptop ka data alag hota hai: customer ke phone se bheja note
aapke laptop par nahi dikhega. Login aur roles sirf frontend par check hote hain, aur online payment nahi hai.
Real café ke liye Firebase/Supabase jodna hoga (`src/services/db.js` badalni hogi) aur SPA hosting mein sab routes index.html par bhejne honge.

The demo accounts and passwords above are public in the code. Do not use them on a live site.
