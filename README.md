# ระบบวางแผนวันปฏิบัติงาน อุทยานแห่งชาติเอราวัณ

โปรเจกต์นี้แยกเป็น 2 ส่วน

- `frontend/` สำหรับ Web App และ PWA ที่ Deploy บน Vercel
- `gas/` สำหรับ Google Apps Script API ที่เชื่อม Google Sheets และ Google Drive

## โครงสร้างหลัก

- `frontend/app` หน้าเว็บและ API routes ฝั่ง Vercel
- `frontend/components` UI components
- `frontend/lib` utility และ type definitions
- `frontend/public` static assets และ service worker
- `gas/Code.gs` business logic หลักบน Google Apps Script
- `gas/appsscript.json` manifest ของ Apps Script

## การเริ่มต้นใช้งาน Frontend

1. คัดลอก `frontend/.env.example` เป็น `frontend/.env.local`
2. ใส่ค่า `GAS_WEB_APP_URL` ให้เป็น URL ของ Google Apps Script Web App
3. ติดตั้งแพ็กเกจด้วย `npm install`
4. รัน local development ด้วย `npm run dev`
5. Deploy โฟลเดอร์ `frontend` ไปที่ Vercel

## การตั้งค่า Google Apps Script

1. สร้าง Apps Script project ใหม่
2. คัดลอกไฟล์ในโฟลเดอร์ `gas/` ไปใส่ในโปรเจกต์ Apps Script
3. ตั้ง Script Properties ต่อไปนี้ตามต้องการ
   - `APP_SPREADSHEET_ID`
   - `APP_DRIVE_FOLDER_ID`
   - `DEFAULT_ADMIN_USERNAME`
   - `DEFAULT_ADMIN_PASSWORD`
   - `DEFAULT_ADMIN_NAME`
4. Deploy เป็น Web App และกำหนดสิทธิ์ให้ frontend เรียกใช้งานได้
5. นำ URL ที่ได้มาใส่ใน `frontend/.env.local`

## ค่าเริ่มต้นสำคัญ

ถ้าไม่กำหนด Script Properties ระบบจะ fallback ไปใช้ค่าใน draft และจะสร้าง admin เริ่มต้นดังนี้

- Username: `admin`
- Password: `admin1234`

## สิ่งที่มีในชุดเริ่มต้นนี้

- หน้า Landing และ Login
- Dashboard shell สำหรับ User/Admin
- API routes ฝั่ง Vercel สำหรับ auth และโหลด app data
- Google Apps Script backend สำหรับ setup sheet, login, session, work cycle, work plan, schedule request, check-in, check-out
- PWA manifest และ service worker แบบเริ่มต้น

## ขั้นตอนถัดไปที่แนะนำ

- เชื่อมต่อหน้า form แต่ละฟังก์ชันกับ API ให้ครบ
- เพิ่ม validation ฝั่ง UI ตาม business rules เพิ่มเติม
- ตั้งค่า icon จริงสำหรับ PWA
- เพิ่ม automated tests และ seed data สำหรับทดสอบระบบ
