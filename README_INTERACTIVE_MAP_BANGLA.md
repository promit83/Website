# TravelAI Interactive Map — বাংলা নির্দেশনা

এই সংস্করণে আগের 3D Earth বাদ দিয়ে সাধারণ interactive street map ব্যবহার করা হয়েছে, যাতে জায়গার নাম সার্চ করলে রাস্তা/এলাকা-সহ ম্যাপে লোকেশন দেখা যায়।

## কীভাবে কাজ করবে
- Map: Leaflet 1.9.4
- Primary map tiles: Esri World Street Map
- Fallback map tiles: CARTO Voyager
- Place search: Photon geocoder; প্রয়োজনে Nominatim fallback
- Search করলে map ওই জায়গায় zoom করবে এবং marker/popup দেখাবে।
- Country dropdown থেকে দেশ বাছলেও map-এ country centre দেখাবে।
- TravelAI-র curated destination ও attraction suggestion রাখা হয়েছে।

## Deploy
1. ZIP Extract করুন।
2. `travelai_work` ফোল্ডারের ভেতরের সব ফাইল GitHub repository-তে upload/replace করুন।
3. Netlify-তে আগের মতো deploy দিন।
4. Live site-এ hard refresh দিন: `Ctrl + Shift + R`।

## গুরুত্বপূর্ণ
- Map tiles এবং geocoding-এর জন্য internet প্রয়োজন।
- Map provider-দের availability, rate limit বা network blocking-এর কারণে কোনো এলাকায় সাময়িকভাবে tile/search ব্যর্থ হতে পারে।
- Map-এ provider attribution দেখানো থাকে; সেটি মুছবেন না।
- Google Maps API key লাগবে না। এটি Google Maps নয়; এটি Esri/CARTO street map layer।
