# Vercel Deploy - Oddiy yo'riqnoma

## Muammo: "Faqat kod ko'rinadi"

**Sabab:** Frontend build bo'lmagan yoki noto'g'ri sozlangan.

## Yechim:

### 1. Vercel.com da yangi loyiha yarating
- **Import Git Repository** tanlang (GitHub/GitLab)
- Yoki ZIP file upload qiling

### 2. Framework sozlamalari:
- **Framework Preset:** `Vite` tanlang
- **Build Command:** `vite build`  
- **Output Directory:** `dist`
- **Install Command:** `npm install`

### 3. Environment Variables qo'shing:
```
DATABASE_URL = your_neon_database_url_here
NODE_ENV = production
```

### 4. Deploy qiling!

## Agar yana muammo bo'lsa:

### Variant A: Manual build
1. Vercel dashboard da **Settings** > **General**
2. **Framework Preset** ni `Other` ga o'zgartiring
3. **Build Command:** `npm run build`
4. **Output Directory:** `dist`

### Variant B: Frontend-only deploy
1. Faqat `client/` papkasini deploy qiling
2. Backend uchun alohida Vercel project yarating

## API endpoint'lar:
- Frontend: `your-site.vercel.app`
- API: `your-site.vercel.app/api/hospitals/search`

---

**Eng oddiy yechim:** vercel.json faylini o'chirib, Vercel'ning auto-detection ishlatish.