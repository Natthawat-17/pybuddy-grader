# คู่มือเอา PyBuddy Grader ขึ้นออนไลน์ 24 ชม. ฟรี 100% (Render + Turso)

ไม่ต้องผูกบัตรเครดิต ใช้เวลาทำประมาณ 5–10 นาที ทำตามทีละขั้นตอนได้เลยครับ:

---

## ขั้นที่ 1: สร้างฐานข้อมูลฟรีบน Turso (เก็บคะแนนเพื่อนถาวร ไม่หายตอนเว็บรีสตาร์ท)

1. เข้าไปที่ [https://turso.tech](https://turso.tech) แล้วกด **Sign Up / Log in with GitHub** (ฟรี, ไม่ต้องใส่บัตร)
2. กดปุ่ม **Create Database**
   - ตั้งชื่อฐานข้อมูล เช่น `pybuddy-grader`
   - เลือก Group / Region ที่ใกล้ไทยที่สุด (เช่น **Singapore** หรือ **Tokyo**)
   - กดสร้าง
3. เมื่อสร้างเสร็จ เข้าไปที่หน้า Database นั้น แล้วกดปุ่ม **Create Token** (หรือ **Connect**):
   - คัดลอก **Database URL** (หน้าตาประมาณ `libsql://pybuddy-grader-xxxx.turso.io`) → เก็บไว้ใส่ช่อง `TURSO_DATABASE_URL`
   - คัดลอก **Auth Token** (ข้อความยาวๆ) → เก็บไว้ใส่ช่อง `TURSO_AUTH_TOKEN`

---

## ขั้นที่ 2: อัปโหลดโปรเจกต์ขึ้น GitHub

1. สร้าง Repository ใหม่บน [https://github.com/new](https://github.com/new) (ตั้งเป็น Private หรือ Public ก็ได้ เช่น `pybuddy-grader`)
2. เปิด Terminal ในโฟลเดอร์ `c:\Users\natth\Desktop\grader` แล้วรันคำสั่ง:
   ```powershell
   git init
   git add .
   git commit -m "Initial PyBuddy Grader"
   git branch -M main
   git remote add origin https://github.com/<ชื่อผู้ใช้ของคุณ>/pybuddy-grader.git
   git push -u origin main
   ```

---

## ขั้นที่ 3: Deploy ฟรีบน Render (เลือก Region สิงคโปร์ ใกล้ไทยเร็วมาก)

1. เข้าไปที่ [https://render.com](https://render.com) แล้วกด **Sign in with GitHub** (ฟรี, ไม่ต้องใส่บัตร)
2. กด **New +** → เลือก **Blueprint** (ระบบจะอ่านไฟล์ `render.yaml` ที่เราเตรียมไว้ให้อัตโนมัติ!)
3. เลือก Repository `pybuddy-grader` ของคุณ
4. กรอกค่า Environment Variables 3 ช่องที่ระบบถาม:
   - `ADMIN_PASSWORD` = รหัสผ่านเข้าหน้า `/admin` ที่คุณต้องการตั้ง (เช่น `mysecret2026`)
   - `TURSO_DATABASE_URL` = URL จาก Turso (`libsql://...`)
   - `TURSO_AUTH_TOKEN` = Token จาก Turso
   *(ส่วน `ROOM_CODE` ตั้งเริ่มต้นเป็น `PY101` เปลี่ยนทีหลังได้ในหน้า `/admin` และ `JWT_SECRET` ระบบสุ่มให้อัตโนมัติ)*
5. กด **Apply** รอประมาณ 2–3 นาที จะได้ลิงก์เว็บ เช่น `https://pybuddy-grader.onrender.com` ส่งให้เพื่อนเข้าฝึกได้เลย!

---

## ขั้นที่ 4 (แนะนำ): ทำให้เว็บตื่น 24 ชม. ไม่ต้องรอโหลด 30 วินาที

Render Free Tier ให้โควต้าฟรี **750 ชั่วโมง/เดือน** (เพียงพอเปิด 24 ชม. ทั้งเดือนสำหรับ 1 เว็บ) แต่จะหลับเองถ้าไม่มีคนเข้าเกิน 15 นาที

วิธีทำให้เว็บพร้อมใช้งานทันทีตลอด 24 ชม. แบบฟรี:
1. เข้า [https://cron-job.org](https://cron-job.org) หรือ [https://uptimerobot.com](https://uptimerobot.com) (สมัครฟรี)
2. สร้าง Monitor / Cronjob ให้ยิง HTTP `GET` มาที่:
   `https://<ชื่อเว็บของคุณ>.onrender.com/api/health`
3. ตั้งความถี่เป็น **ทุกๆ 10 นาที**

เสร็จเรียบร้อย! เพื่อนจะเปิดลิงก์เข้ามาฝึก Python, File I/O, NumPy, Pandas ได้ทันที 24 ชม. และคุณสามารถเปิด `/admin` เช็กคะแนนและโค้ดของเพื่อนทุกคนได้จากมือถือหรือคอมพิวเตอร์ตลอดเวลาครับ
