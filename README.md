# Weather Dashboard

یک داشبورد آبوهوای modern و دوزبانه (فارسی/انگلیسی) ساختهشده با Next.js، با پشتیبانی از دو زبان، تم روشن/تیره، واحدهای سانتیگراد/فارنهایت و RTL.

اسکرینشاتها و استایل بر پایهی [Open-Meteo](https://open-meteo.com/) و [TanStack Query](https://tanstack.com/query) ساخته شدهاند.

## ✨ امکانات

- 🌍 **دیتای زنده و واقعی** — همهی اطلاعات آبوهوا از API عمومی [Open-Meteo](https://open-meteo.com/) دریافت میشود (نه دادهی ماک)
  - آبوهوای فعلی، پیشبینی ساعتی (۴۸ ساعت) و هفتگی (۷ روز)
  - شاخص کیفیت هوا (European AQI)
  - جستجوی شهری با geocoding
- 🌐 **دوزبانه** — فارسی و انگلیسی، با پشتیبانی کامل RTL
- 🌙 **تم روشن/تیره**، تغییر زودپسند
- 🌡️ **واحدهای °C / °F**
- 📍 **ذخیرهی شهرها** — لیست شهرهای اضافهشده، شهر انتخابی و جستجوهای اخیر در `localStorage` پیشفرض و با رفرش نمیروند
- ⚡ **کش هوشمند React Query** برای جلوگیری از double-fetch و نمایش دادهی کششده حین رفرش

## 🗂️ ساختار پروژه

```
src/
├── api/          # لایهی گرفتن داده از Open-Meteo + هوکهای React Query
├── app/          # صفحهها و layout (Next.js App Router)
├── components/   # کامپوننتهای UI (Hero، Chart، Stats، ساعت، هفته و …)
├── i18n/         # محتوای ترجمه (en/fa) و پراوایدر زبان
├── query/        # پراوایدر TanStack Query
├── store/        # state = زوستند (لیست شهرها، تجربه)
└── data.ts       # نوعها، کاتالوگ پیشفرض شهرها و توابع کمکی
```

## 🚀 اجرا

پیشنیاز: [Node.js](https://nodejs.org) + [pnpm](https://pnpm.io)

```bash
# نصب وابستگیها
pnpm install

# محیط توسعه (برای دیتای زنده به اینترنت نیاز دارید)
pnpm dev

# بیلد production
pnpm build

# اجرای بیلد production
pnpm start
```

سپس `http://localhost:3000` را باز کنید.

## 🔌 API و سرویسها

همهی دادهها از [Open-Meteo](https://open-meteo.com/) (رایگان، بدون نیاز به API key) دریافت میشود:

| کاربرد | endpoint |
| --- | --- |
| آبوهوا (فعلی + ساعتی + روزانه) | `https://api.open-meteo.com/v1/forecast` |
| جستجوی شهر | `https://geocoding-api.open-meteo.com/v1/search` |
| کیفیت هوا | `https://air-quality-api.open-meteo.com/v1/air-quality` |

> **نکتهی AQI:** شاخص کیفیت هوا از API دریافت میشود، اما در صورت خطا یا مقدار نامعتبر، مقدار fallback ثابت `28` (کیفیت خوب) برمیگردد.

## 🔍 تکنولوژیها

- [Next.js](https://nextjs.org/) (App Router)
- [React](https://react.dev) 19
- [TanStack Query](https://tanstack.com/query) — کش و سمتاصالت داده
- [Zustand](https://github.com/pmndrs/zustand) — مدیریت state کلاینت
- [i18next](https://www.i18next.com/) + [react-i18next](https://react.i18next.com/) — ترجمه
- [Tailwind CSS](https://tailwindcss.com/) v4
- [lucide-react](https://lucide.dev/) — آیکونها

## ℹ️ یادداشتها

- داده برای هر شهر با مختصات (latitude/longitude) از Open-Meteo گرفته میشود، پس برای نمایش دیتای زنده به اتصال اینترنت نیاز دارید.
- شهر پیشفرض (seed) تهران است تا اولین بازدید خالی نباشد.
