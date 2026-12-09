# TravelAI Place Search Fix (Bangla)

এই আপডেটে Earth-এর rotation ও location marker একই longitude/latitude formula ব্যবহার করে। ফলে search করা জায়গার marker সঠিক অবস্থানে বসবে।

আরও যা ঠিক করা হয়েছে:
- Country name সরাসরি search করলে country centre coordinate ব্যবহার হবে (যেমন Bangladesh)।
- Search result-এ country information দেখানো হবে।
- Photon geocoding-এ exact name match-কে অগ্রাধিকার দেওয়া হবে।
- অস্পষ্ট city search-এর জন্য `Dhaka, Bangladesh`-এর মতো city + country লিখতে পারবে।

## Deploy
1. ZIP extract করো।
2. `travelai_work`-এর সব ফাইল তোমার GitHub repository-তে আপডেট করো।
3. Netlify-তে নতুন deploy দাও।
4. সাইটে Ctrl + Shift + R চাপো।

Place search-এর জন্য internet connection এবং Photon geocoding service-এ access প্রয়োজন।
