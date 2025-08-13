# Vercel Deploy Qo'llanmasi

## 1. Barcha fayllarni zip qilish

### Kerakli fayllar ro'yxati:
```
kasalxona-qidirish/
├── api/
│   └── hospitals/
│       └── search.ts          # Vercel serverless function
├── client/
│   ├── src/
│   │   ├── components/        # Barcha React komponentlar
│   │   ├── hooks/            # Custom hooklar
│   │   ├── lib/              # Utility funksiyalar
│   │   ├── pages/            # Sahifalar
│   │   ├── services/         # OpenStreetMap API servisi
│   │   ├── App.tsx           # Asosiy React komponenti
│   │   ├── index.css         # CSS styling
│   │   └── main.tsx          # React entry point
│   └── index.html            # HTML shablon
├── server/
│   ├── index.ts              # Express server
│   ├── routes.ts             # API routes
│   ├── storage.ts            # Ma'lumotlar bazasi
│   └── vite.ts               # Vite sozlamalari
├── shared/
│   └── schema.ts             # Ma'lumotlar modellari
├── components.json           # UI komponentlar sozlamalari
├── drizzle.config.ts         # Database konfiguratsiya
├── package.json              # Dependencies
├── package-lock.json         # Lock file
├── postcss.config.js         # PostCSS sozlamalari
├── tailwind.config.ts        # Tailwind CSS sozlamalari
├── tsconfig.json             # TypeScript sozlamalari
├── vercel.json               # Vercel deploy sozlamalari
├── vite.config.ts            # Vite sozlamalari
├── README_VERCEL.md          # Deploy qo'llanmasi
└── DEPLOY_GUIDE.md           # Ushbu fayl
```

## 2. Vercel.com'da deploy qilish

### Qadamlar:
1. **Vercel.com** saytiga kiring
2. **"New Project"** tugmasini bosing
3. **"Import from Git Repository"** yoki **"Upload"** tanlang
4. Zip faylni yuklang yoki GitHub repo'ni import qiling

### Environment Variables qo'shish:
Vercel panelida **Settings > Environment Variables** bo'limida:

```
DATABASE_URL = your_neon_database_connection_string
NODE_ENV = production
```

## 3. Neon Database sozlash

### Neon.tech saytida:
1. **Free account** yarating
2. **PostgreSQL database** yarating
3. **Connection string** ni nusxalang
4. Vercel'da **Environment Variables**'ga qo'shing

### Database URL formati:
```
postgresql://username:password@hostname/database_name?sslmode=require
```

## 4. Deployment sozlamalari

**Frontend va Backend birga deploy qilish uchun:**

### Framework Preset:
- **Other** yoki **Vite** tanlang

### Build Command:
```bash
vite build
```

### Output Directory:
```bash
dist
```

### Root Directory:
```bash
.
```

### Install Command:
```bash
npm install
```

### Environment Variables (muhim!):
```
DATABASE_URL=your_neon_postgres_url
NODE_ENV=production
```

## 5. Agar "faqat kod ko'rinsa" muammosi:

1. **Vercel Dashboard'da:**
   - Settings > Functions 
   - Node.js Version: **18.x** yoki **20.x**

2. **Build va Output:**
   - Build Command: `vite build`
   - Output Directory: `dist`

3. **Routes tuzatish:**
   - `vercel.json` fayli API va static fayllar uchun yo'llarni belgilaydi

## 5. Test qilish

Deploy qilingandan so'ng quyidagilarni sinab ko'ring:

### Frontend:
✅ Sahifa to'g'ri yuklandi  
✅ GPS tugmasi ishlaydi  
✅ Qidiruv formi to'g'ri ishlaydi  
✅ OpenStreetMap/Database rejimi tugmalari  

### Backend API:
✅ `/api/hospitals/search` endpoint ishlaydi  
✅ Ma'lumotlar bazasi ulanish  
✅ OpenStreetMap API ishlaydi  

### Features:
✅ GPS orqali joylashuvni aniqlash  
✅ Ma'lumotlar bazasi qidiruvi  
✅ OpenStreetMap qidiruvi  
✅ Google Maps va OSM linklari  
✅ Responsive dizayn  

## 6. Xatoliklarni bartaraf etish

### Keng tarqalgan muammolar:

**API ishlmaydi:**
- Environment Variables to'g'ri sozlanganini tekshiring
- Database connection string to'g'ri ekanini tasdiqlang

**Frontend yuklenmaydi:**
- Build command to'g'ri ekanini tekshiring
- Static fayllar yo'li to'g'ri ekanini tasdiqlang

**CORS xatolari:**
- API faylida CORS headers to'g'ri sozlangan

## 7. Custom Domain (ixtiyoriy)

Vercel panelida **Settings > Domains** bo'limida o'z domeningizni ulashingiz mumkin.

---

🎉 **Muvaffaqiyatli deploy qilganingizdan so'ng saytingiz butun dunyoga ochiq bo'ladi!**

### Sayt imkoniyatlari:
- 🌍 OpenStreetMap orqali dunyodagi kasalxonalarni qidirish
- 📍 GPS joylashuvni aniqlash
- 🏥 Ma'lumotlar bazasidan qidirish
- 🗺️ Google Maps va OpenStreetMap integratsiya
- 📱 Mobile-friendly responsive dizayn
- 🌙 Zamonaviy dark theme
- 🇺🇿 To'liq uzbek tilida interfeys