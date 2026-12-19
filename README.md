# PyBuddy Grader — ระบบฝึกเขียน Python สำหรับเตรียมสอบ (Non-CS Friendly)

เว็บ Grader ฝึกเขียนโปรแกรมภาษา Python ที่ออกแบบมาเฉพาะสำหรับผู้เรียนที่ไม่ได้เรียนสายคอมพิวเตอร์ ครอบคลุมตั้งแต่พื้นฐานจนถึง **File I/O, NumPy และ Pandas** พร้อม **ระบบหลังบ้าน (Admin Dashboard)** ดูคะแนนและตรวจโค้ดเพื่อนทุกคน

## จุดเด่น
- **ไม่ต้องติดตั้งโปรแกรมใดๆ:** รัน Python 3 จริงบนเบราว์เซอร์ด้วย **Pyodide Web Worker** (รองรับ `numpy`, `pandas`, และ Virtual File System สำหรับ `open()` / `pd.read_csv()` / เขียนไฟล์)
- **แปล Error เป็นภาษาไทย:** อธิบาย Error ยอดฮิต (`SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `KeyError`, `FileNotFoundError`, `Timeout`) พร้อมแนวทางแก้ไข
- **Visual Diff & Progressive Hints:** เปรียบเทียบคำตอบทีละบรรทัด + คำใบ้ไล่ระดับ 3 ขั้น + ตัวอย่างไฟล์ข้อมูลจำลอง
- **ชุดโจทย์ตั้งต้น 25 ข้อ (8 หมวด):** Basics & I/O, Conditions, Loops, Strings & Lists, Dictionary & Set, Functions, File I/O, และ NumPy & Pandas (พร้อมหน้า **ชีทโจทย์รวมสำหรับเซฟเป็น PDF**)
- **ระบบหลังบ้าน (`/admin`):** ตาราง Scoreboard Matrix, คลิกเปิดตรวจโค้ดล่าสุดของเพื่อนแต่ละคน, ดูสถิติข้อที่เพื่อนติดเยอะ และ Export คะแนนเป็นไฟล์ `.csv` (เปิดใน Excel ภาษาไทยไม่เพี้ยน)

---

## วิธีรันใช้งานบนเครื่อง (Local)

```bash
# 1. ติดตั้งแพ็กเกจทั้งหมด (ทำครั้งเดียว)
npm install
npm run install:all

# 2. โหมดพัฒนา (รันทั้ง Frontend และ Backend พร้อมกัน)
npm run dev
# เปิดเว็บที่ http://localhost:5173
```

หรือรันแบบ Production (เซิร์ฟเวอร์เดียวเสิร์ฟทั้งเว็บและ API):
```bash
npm run build
npm start
# เปิดเว็บที่ http://localhost:3001
```

## รหัสเริ่มต้น (ตั้งค่าผ่าน Environment Variable หรือเปลี่ยนได้ในหน้า Admin)
- **Room Code (รหัสเข้าห้องเรียนสำหรับเพื่อน):** `PY101` (`ROOM_CODE`)
- **รหัสผ่านหลังบ้าน (`/admin`):** `admin1234` (`ADMIN_PASSWORD`)

## การนำไปโฮสต์ให้เพื่อนเข้าผ่านอินเทอร์เน็ต (เช่น Render / Railway)
1. อัปโหลดโปรเจกต์ขึ้น GitHub
2. สร้าง Web Service ใหม่บน Render หรือ Railway (Node 22+)
3. ตั้งค่า:
   - **Build Command:** `npm install && npm run install:all && npm run build`
   - **Start Command:** `npm start`
   - **Environment Variables:** `ROOM_CODE`, `ADMIN_PASSWORD`, `JWT_SECRET`
