# TravelAI Authentication Setup (Bangla)

এই ZIP-এ আগের Login/Registration UI রেখে নিচের server-side feature যোগ করা হয়েছে:
- Email + password login
- Registration-এর পরে ৬ সংখ্যার email OTP verification (১০ মিনিট মেয়াদ, সর্বোচ্চ ৫ বার ভুল চেষ্টা)
- Forgot password email OTP এবং reset
- Google Identity Services sign-in (OAuth ID token server-side verify করা হয়)
- HttpOnly session cookie, bcrypt password hashing, rate limiting
- Basic signed-in account dashboard এবং logout

## খুব গুরুত্বপূর্ণ
কোড প্রস্তুত করা হয়েছে, কিন্তু Gmail SMTP ও Google OAuth credential ছাড়া ইমেইল OTP / Google Login চালু হবে না। কোনো password, App Password, API secret বা OAuth secret ChatGPT-তে পাঠাবে না। এগুলো শুধু Render-এর Environment Variables-এ বসাবে।

## 1) Gmail App Password তৈরি
1. যে Gmail account থেকে TravelAI-এর OTP পাঠাবে, সেটিতে Google 2-Step Verification চালু করো।
2. Google Account-এর App passwords পেজে গিয়ে নতুন App Password তৈরি করো। Google যদি App Password অপশন না দেখায়, ওই অ্যাকাউন্টে এই পদ্ধতি পাওয়া যাচ্ছে না।
3. App Password কাউকে দেবে না এবং GitHub-এ আপলোড করবে না।

Render Environment Variables:
- `SMTP_HOST` = `smtp.gmail.com`
- `SMTP_PORT` = `587`
- `SMTP_SECURE` = `false`
- `SMTP_USER` = OTP পাঠানোর Gmail address
- `SMTP_PASS` = Google-এর তৈরি App Password (space ছাড়া)
- `MAIL_FROM` = `TravelAI <your-gmail-address>`

## 2) Google Login credential
1. Google Cloud Console-এ একটি project তৈরি/নির্বাচন করো।
2. Google Auth Platform / OAuth consent screen configure করো।
3. Credentials থেকে OAuth Client ID তৈরি করো; Application type হবে Web application.
4. Authorized JavaScript origins-এ তোমার সম্পূর্ণ Netlify origin যোগ করো, যেমন `https://your-site.netlify.app` (শেষে slash নয়)।
5. OAuth Client ID কপি করো। এটা public client ID, কিন্তু client secret কখনো HTML-এ বসাবে না।
6. `index.html`-এর নিচের config-এ `PASTE_YOUR_GOOGLE_CLIENT_ID_HERE`-এর জায়গায় Client ID বসাও:
   `window.TRAVELAI_CONFIG = { googleClientId: "...apps.googleusercontent.com" };`
7. একই Client ID Render Environment Variable `GOOGLE_CLIENT_ID`-তে বসাও।

## 3) Render Backend deploy
1. এই project GitHub repository-তে upload করো। `.env` বা কোনো secret upload করবে না।
2. Render-এ New → Blueprint নির্বাচন করে repository connect করো; `render.yaml` deploy config ব্যবহার করবে।
3. Render service-এর Environment-এ উপরের SMTP values বসাও এবং `ADMIN_EMAILS`-এ admin email address (একাধিক হলে comma দিয়ে) বসাও।
4. `JWT_SECRET`-এর জন্য কমপক্ষে 32-character random secret ব্যবহার করো; Render-এর generated value থাকলে সেটি রেখো।
5. `FRONTEND_ORIGIN`-এ তোমার exact Netlify site origin বসাও।
6. Deploy শেষে Render service-এর URL নোট করো, যেমন `https://travelai-backend.onrender.com`।

## 4) Netlify frontend connect
1. `travelai_work/_redirects` ফাইলে `https://YOUR-RENDER-SERVICE.onrender.com`-এর জায়গায় নিজের Render URL বসাও।
2. `render.yaml`/Render Environment-এর `FRONTEND_ORIGIN`-এ exact Netlify URL বসানো আছে কি না দেখো।
3. `index.html`-এ Google Client ID বসাও।
4. `travelai_work`-এর contents Netlify-তে deploy করো।
5. `https://YOUR-RENDER-SERVICE.onrender.com/api/health` খুলে `{ "ok": true ... }` response দেখো।

## 5) Database persistence warning
এই project-এর existing database SQLite। Render Free web service-এর local filesystem persistent নয়; free instance restart/redeploy হলে SQLite data হারাতে পারে। বাস্তব user account রাখার আগে persistent disk-enabled paid Render service-এ DB_PATH `/var/data/travelai.sqlite` করে disk mount `/var/data` সেট করো, অথবা production PostgreSQL-এ migrate করো।

## 6) Test checklist
- Signup → email-এ OTP → verify → dashboard
- Logout → Login
- Forgot password → email OTP → reset → নতুন password দিয়ে login
- Google Login (authorized Netlify origin থেকে)
- Admin access কেবল `ADMIN_EMAILS`-এ থাকা verified email-এ

এই featureগুলো live site-এ কাজ করছে বলা যাবে কেবল deploy করে নিজের email/Google account দিয়ে test করার পর।
