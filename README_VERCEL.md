# Vercel'da Deploy qilish yo'riqnomasi

## 1. Loyihani tayyorlash

### Kerakli fayllar:
- ✅ `vercel.json` - Vercel konfiguratsiya fayli
- ✅ Barcha kod fayllar tayyorlandi
- ✅ Database URL muhit o'zgaruvchisini sozlash kerak

## 2. Vercel'da deploy qilish qadamlari:

### A) Vercel hisobiga kiring:
1. [vercel.com](https://vercel.com) saytiga kiring
2. GitHub hisobingiz bilan ro'yxatdan o'ting

### B) Loyihani import qiling:
1. "New Project" tugmasini bosing
2. GitHub repository'ingizni import qiling
3. Yoki zip faylni yuklang

### C) Muhit o'zgaruvchilarini sozlang:
Vercel panelida Environment Variables bo'limida quyidagilarni qo'shing:

```
DATABASE_URL=your_neon_database_url_here
NODE_ENV=production
```

### D) Deploy tugmasini bosing!

## 3. Fayllar tayyorligi:

### Frontend (React):
- ✅ `client/` papkasida barcha React komponentlar
- ✅ Vite build konfiguratsiyasi
- ✅ Tailwind CSS sozlamalari

### Backend (Express):
- ✅ `server/index.ts` - asosiy server fayli
- ✅ API routes `/api/hospitals/search`
- ✅ OpenStreetMap integratsiyasi
- ✅ Database ulanish sozlamalari

### Styling:
- ✅ Modern glass-morphism dizayn
- ✅ Qorong'u tema
- ✅ Responsive layout

## 4. Ma'lumotlar bazasi:

### Neon PostgreSQL:
1. [neon.tech](https://neon.tech) saytida hisobingiz bor bo'lishi kerak
2. Database URL'ni Environment Variables'ga qo'shing
3. Database avtomatik tuziladi

## 5. Test qilish:

Deploy qilingandan so'ng:
1. GPS funksiyasini sinab ko'ring
2. OpenStreetMap qidiruvini test qiling
3. Ma'lumotlar bazasi rejimini ham sinang

## 6. Qo'shimcha sozlamalar:

### Custom Domain:
Vercel panelida Settings > Domains bo'limidan o'z domeningizni ulashingiz mumkin.

### Analytics:
Vercel Analytics'ni yoqib, foydalanuvchilar statistikasini ko'rishingiz mumkin.

---

🎉 **Tayyor!** Saytingiz Vercel'da ishga tushdi va butun dunyo bo'ylab OpenStreetMap orqali kasalxonalarni qidiraydi!