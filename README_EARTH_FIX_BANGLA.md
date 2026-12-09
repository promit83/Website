# TravelAI 3D Earth Map Fix

এই ZIP-এ `index.html`-এর `<head>` অংশে একটি Import Map যোগ করা হয়েছে। Three.js-এর `OrbitControls` মডিউল `three` নামে dependency import করে; Import Map না থাকলে browser সেটি resolve করতে পারে না, ফলে কালো globe ও `3D Earth could not load` দেখা যায়।

## Netlify-তে আপডেট
1. ZIP Extract করো।
2. `travelai_work` ফোল্ডারের ভেতরের সব ফাইল Netlify-তে deploy করো (এই ফোল্ডারটিই publish directory)।
3. Deploy শেষ হলে website hard refresh করো: `Ctrl + Shift + R`।
4. World Map section খুলে দেখো 3D Earth এবং country list লোড হয় কি না।

## গুরুত্বপূর্ণ
- Three.js ও Earth texture load করতে browser-এ internet connection থাকতে হবে; CDN access blocked থাকলে globe লোড হবে না।
- Backend/registration চালু করতে Render service deploy এবং `_redirects`-এ আসল Render URL বসানো এখনও আলাদা ধাপ। এই Earth fix Backend deploy করে না।
