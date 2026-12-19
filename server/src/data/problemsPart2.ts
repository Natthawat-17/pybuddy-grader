import type { Problem } from '../types.js';

export const problemsPart2: Problem[] = [
  // ================= MODULE 6: Functions =================
  {
    id: '16-func-prime',
    orderIndex: 16,
    category: '6. Functions',
    title: 'ฟังก์ชันตรวจสอบจำนวนเฉพาะ (is_prime)',
    difficulty: 'easy',
    mode: 'function',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 / CMU 204111 (Writing Functions)',
    description: `เขียนฟังก์ชันชื่อ \`is_prime(n)\` ที่รับจำนวนเต็ม \`n\` แล้วคืนค่า (\`return\`):
- \`True\` หาก \`n\` เป็นจำนวนเฉพาะ (จำนวนเต็มที่มากกว่า 1 และมีตัวหารลงตัวแค่ 1 กับตัวมันเอง)
- \`False\` หากไม่ใช่จำนวนเฉพาะ (รวมถึงเลข 0, 1 และเลขติดลบ)

> 💡 ข้อนี้เป็น **โหมด Function** ไม่ต้องเขียน \`input()\` ระบบจะเรียกใช้ฟังก์ชัน \`is_prime(...)\` ของคุณไปตรวจโดยตรง`,
    starterCode: `def is_prime(n):
    # เขียนโค้ดตรวจสอบจำนวนเฉพาะแล้ว return True หรือ False
    pass
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'is_prime(7) -> True',
        functionTestCode: 'print(is_prime(7))',
        expectedStdout: 'True',
      },
      {
        id: 'tc2',
        label: 'is_prime(12) -> False',
        functionTestCode: 'print(is_prime(12))',
        expectedStdout: 'False',
      },
      {
        id: 'tc3',
        label: 'is_prime(1) และ is_prime(2)',
        functionTestCode: 'print(is_prime(1), is_prime(2))',
        expectedStdout: 'False True',
      },
      {
        id: 'tc4',
        label: 'เคสซ่อน (0, -5, 97)',
        hidden: true,
        functionTestCode: 'print(is_prime(0), is_prime(-5), is_prime(97))',
        expectedStdout: 'False False True',
      },
    ],
    hints: [
      'ถ้า n < 2 ให้ return False ทันที เพราะ 1 และเลขติดลบไม่ใช่จำนวนเฉพาะ',
      'วนลูป for i in range(2, int(n ** 0.5) + 1): ถ้า n % i == 0 ให้ return False ทันที',
      'ถ้าวนลูปจนจบโดยไม่มีตัวไหนหารลงตัวเลย ให้ return True นอกลูป',
    ],
    solutionCode: `def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True`,
  },
  {
    id: '17-func-net-price',
    orderIndex: 17,
    category: '6. Functions',
    title: 'ฟังก์ชันคำนวณราคาสุทธิหลังส่วนลดและ VAT',
    difficulty: 'easy',
    mode: 'function',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python พื้นฐานสายธุรกิจ/บัญชี',
    description: `เขียนฟังก์ชัน \`calc_net_price(price, discount_pct)\` ที่รับ:
- \`price\`: ราคาสินค้าก่อนลด (float/int)
- \`discount_pct\`: เปอร์เซ็นต์ส่วนลด (เช่น \`10\` หมายถึงลด 10%)

ขั้นตอนการคำนวณ:
1. หักส่วนลดก่อน: \`after_discount = price * (1 - discount_pct / 100)\`
2. บวกภาษีมูลค่าเพิ่ม **VAT 7%**: \`net = after_discount * 1.07\`
3. คืนค่า (\`return\`) เป็นตัวเลขที่ปัดเศษทศนิยม **2 ตำแหน่ง** ด้วย \`round(net, 2)\`

**ตัวอย่าง**
- \`calc_net_price(1000, 10)\` → ลดเหลือ 900 → บวก VAT 7% → คืนค่า \`963.0\``,
    starterCode: `def calc_net_price(price, discount_pct):
    # คำนวณราคาหลังหักส่วนลด + VAT 7% และ return ปัดเศษ 2 ตำแหน่ง
    pass
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ราคา 1000 ลด 10%',
        functionTestCode: 'print(f"{calc_net_price(1000, 10):.2f}")',
        expectedStdout: '963.00',
      },
      {
        id: 'tc2',
        label: 'ราคา 250 ไม่มีส่วนลด (0%)',
        functionTestCode: 'print(f"{calc_net_price(250, 0):.2f}")',
        expectedStdout: '267.50',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (ราคา 499 ลด 15%)',
        hidden: true,
        functionTestCode: 'print(f"{calc_net_price(499, 15):.2f}")',
        expectedStdout: '453.84',
      },
    ],
    hints: [
      'อย่าลืมลำดับการคิด: หักส่วนลดจาก price ก่อน แล้วค่อยนำยอดที่เหลือมาคูณ 1.07',
      'after_discount = price * (1 - discount_pct / 100) แล้ว net = after_discount * 1.07',
      'คืนค่าด้วย return round(net, 2) (ไม่ต้อง print ข้างในฟังก์ชัน)',
    ],
    solutionCode: `def calc_net_price(price, discount_pct):
    after_discount = price * (1 - discount_pct / 100)
    net = after_discount * 1.07
    return round(net, 2)`,
  },
  {
    id: '18-func-grade-summary',
    orderIndex: 18,
    category: '6. Functions',
    title: 'ฟังก์ชันสรุปจำนวนเกรดทั้งห้อง (Return Dict)',
    difficulty: 'medium',
    mode: 'function',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์มหาวิทยาลัย (List + Dict + Function)',
    description: `เขียนฟังก์ชัน \`grade_summary(scores)\` รับ List ของคะแนน แล้วคืนค่าเป็น **Dictionary** ที่นับจำนวนคนในแต่ละเกรดครบทุกคีย์ \`'A', 'B', 'C', 'D', 'F'\` (แม้เกรดนั้นจะมี 0 คนก็ต้องมีคีย์อยู่)

เกณฑ์: A (≥80), B (70–79), C (60–69), D (50–59), F (<50)

**ตัวอย่าง**
- \`grade_summary([85, 72, 90, 45])\`
- คืนค่า \`{'A': 2, 'B': 1, 'C': 0, 'D': 0, 'F': 1}\``,
    starterCode: `def grade_summary(scores):
    result = {'A': 0, 'B': 0, 'C': 0, 'D': 0, 'F': 0}
    # วนลูปเช็กคะแนนแต่ละตัวแล้วบวกเพิ่มใน result
    return result
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1 ([85, 72, 90, 45])',
        functionTestCode: 'print(grade_summary([85, 72, 90, 45]))',
        expectedStdout: "{'A': 2, 'B': 1, 'C': 0, 'D': 0, 'F': 1}",
      },
      {
        id: 'tc2',
        label: 'ลิสต์ว่าง ([])',
        functionTestCode: 'print(grade_summary([]))',
        expectedStdout: "{'A': 0, 'B': 0, 'C': 0, 'D': 0, 'F': 0}",
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (ครบทุกเกรด)',
        hidden: true,
        functionTestCode: 'print(grade_summary([80, 70, 60, 50, 49, 100]))',
        expectedStdout: "{'A': 2, 'B': 1, 'C': 1, 'D': 1, 'F': 1}",
      },
    ],
    hints: [
      'สร้าง Dictionary ตั้งต้น result = {"A": 0, "B": 0, "C": 0, "D": 0, "F": 0} ไว้ก่อน',
      'วนลูป for s in scores: แล้วใช้ if/elif/else บวกค่า result["A"] += 1 ตามช่วงคะแนน',
      'จบแล้ว return result',
    ],
    solutionCode: `def grade_summary(scores):
    result = {'A': 0, 'B': 0, 'C': 0, 'D': 0, 'F': 0}
    for s in scores:
        if s >= 80:
            result['A'] += 1
        elif s >= 70:
            result['B'] += 1
        elif s >= 60:
            result['C'] += 1
        elif s >= 50:
            result['D'] += 1
        else:
            result['F'] += 1
    return result`,
  },

  // ================= MODULE 7: File I/O =================
  {
    id: '19-file-read-avg',
    orderIndex: 19,
    category: '7. File I/O',
    title: 'อ่านไฟล์คะแนน scores.txt หาค่าเฉลี่ย',
    difficulty: 'easy',
    mode: 'file',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ File Handling พื้นฐาน (open & read)',
    description: `ในระบบมีไฟล์ชื่อ \`scores.txt\` เก็บคะแนนของนิสิต **บรรทัดละ 1 ตัวเลข** (อาจมีบรรทัดว่างปนอยู่ได้)

ให้เขียนโปรแกรมเปิดอ่านไฟล์ \`scores.txt\` แล้วพิมพ์ผลลัพธ์ 2 บรรทัด:
- \`Count: <จำนวนคะแนน>\`
- \`Average: <ค่าเฉลี่ยทศนิยม 2 ตำแหน่ง>\`

> 📂 คุณสามารถกดดูหน้าตาไฟล์ตัวอย่างได้ในแท็บ **ไฟล์ข้อมูลจำลอง** ด้านล่างนี้เลย`,
    starterCode: `# เปิดไฟล์ scores.txt เพื่ออ่านคะแนนแต่ละบรรทัด
scores = []
with open("scores.txt", "r", encoding="utf-8") as f:
    pass

# พิมพ์จำนวนและค่าเฉลี่ยทศนิยม 2 ตำแหน่ง
`,
    sampleFiles: {
      'scores.txt': '78\n85\n92\n65\n80\n',
    },
    testCases: [
      {
        id: 'tc1',
        label: 'ไฟล์ scores.txt ชุดที่ 1 (5 คน)',
        files: { 'scores.txt': '78\n85\n92\n65\n80\n' },
        expectedStdout: 'Count: 5\nAverage: 80.00',
      },
      {
        id: 'tc2',
        label: 'ไฟล์ที่มีบรรทัดว่างและทศนิยม',
        files: { 'scores.txt': '55.5\n\n74.5\n90\n\n' },
        expectedStdout: 'Count: 3\nAverage: 73.33',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (6 คน)',
        hidden: true,
        files: { 'scores.txt': '100\n90\n80\n70\n60\n50\n' },
        expectedStdout: 'Count: 6\nAverage: 75.00',
      },
    ],
    hints: [
      'ใช้ with open("scores.txt", "r", encoding="utf-8") as f: แล้ววนลูปอ่านทีละบรรทัด for line in f:',
      'ตัดช่องว่างและขึ้นบรรทัดใหม่ด้วย s = line.strip() ถ้า s ไม่ว่าง (if s:) ค่อย scores.append(float(s))',
      'คำนวณ avg = sum(scores) / len(scores) แล้วพิมพ์ Count และ Average (:.2f)',
    ],
    solutionCode: `scores = []
with open("scores.txt", "r", encoding="utf-8") as f:
    for line in f:
        s = line.strip()
        if s:
            scores.append(float(s))
print(f"Count: {len(scores)}")
print(f"Average: {sum(scores) / len(scores):.2f}")`,
  },
  {
    id: '20-file-csv-filter',
    orderIndex: 20,
    category: '7. File I/O',
    title: 'อ่านไฟล์ students.csv กรองคนสอบผ่าน',
    difficulty: 'medium',
    mode: 'file',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ File I/O มหาวิทยาลัย (CSV Parsing)',
    description: `มีไฟล์ \`students.csv\` โดยบรรทัดแรกเป็นหัวตาราง \`id,name,score\` และบรรทัดถัดๆ ไปเป็นข้อมูลนิสิตแต่ละคน

ให้เขียนโปรแกรมอ่านไฟล์ \`students.csv\` (ข้ามบรรทัดหัวตาราง) แล้วพิมพ์ **ชื่อนิสิต** ที่ได้คะแนน **ตั้งแต่ 60 ขึ้นไป** บรรทัดละ 1 ชื่อตามลำดับในไฟล์

**ตัวอย่างไฟล์ \`students.csv\`**
\`\`\`
id,name,score
S001,Somchai,85
S002,Suda,52
S003,Somsak,60
\`\`\`
**Output ที่ถูกต้อง:**
\`\`\`
Somchai
Somsak
\`\`\``,
    starterCode: `with open("students.csv", "r", encoding="utf-8") as f:
    header = f.readline()  # ข้ามบรรทัดหัวตาราง
    # อ่านบรรทัดที่เหลือ แยกคอลัมน์ด้วย split(",") แล้วเช็ก score >= 60
`,
    sampleFiles: {
      'students.csv': 'id,name,score\nS001,Somchai,85\nS002,Suda,52\nS003,Somsak,60\nS004,Pranee,45\nS005,Nida,91\n',
    },
    testCases: [
      {
        id: 'tc1',
        label: 'ชุดข้อมูลที่ 1 (5 คน)',
        files: {
          'students.csv': 'id,name,score\nS001,Somchai,85\nS002,Suda,52\nS003,Somsak,60\nS004,Pranee,45\nS005,Nida,91\n',
        },
        expectedStdout: 'Somchai\nSomsak\nNida',
      },
      {
        id: 'tc2',
        label: 'ชุดข้อมูลที่ 2',
        hidden: true,
        files: {
          'students.csv': 'id,name,score\nS101,Beam,59.5\nS102,Fern,60.0\nS103,Ice,77\n',
        },
        expectedStdout: 'Fern\nIce',
      },
    ],
    hints: [
      'หลังข้ามหัวตารางด้วย f.readline() ให้วนลูป for line in f: และเช็ก line = line.strip() ไม่ว่าง',
      'แยกแต่ละคอลัมน์ด้วย sid, name, score = line.split(",") และแปลงคะแนนด้วย float(score)',
      'ถ้า float(score) >= 60: ให้สั่ง print(name)',
    ],
    solutionCode: `with open("students.csv", "r", encoding="utf-8") as f:
    f.readline()
    for line in f:
        line = line.strip()
        if not line:
            continue
        sid, name, score = line.split(",")
        if float(score) >= 60:
            print(name)`,
  },
  {
    id: '21-file-write-report',
    orderIndex: 21,
    category: '7. File I/O',
    title: 'เขียนไฟล์รายงานคนสอบผ่าน (passed.txt)',
    difficulty: 'medium',
    mode: 'file',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ File Read + File Write',
    description: `มีไฟล์ข้อมูล \`raw_scores.txt\` เก็บข้อมูลรูปแบบ \`ชื่อ,คะแนน\` บรรทัดละ 1 คน (ไม่มีหัวตาราง)

ให้เขียนโปรแกรมอ่านไฟล์ \`raw_scores.txt\` แล้ว **เขียนไฟล์ใหม่ชื่อ \`passed.txt\`** เก็บเฉพาะคนที่ได้คะแนน **ตั้งแต่ 50 ขึ้นไป** โดยเขียนรูปแบบ \`ชื่อ: PASS\` บรรทัดละ 1 คน

> 📝 ข้อนี้ระบบจะเข้าไป **เปิดตรวจเนื้อหาในไฟล์ \`passed.txt\`** ที่โปรแกรมคุณสร้างขึ้นโดยตรง`,
    starterCode: `# อ่าน raw_scores.txt แล้วเขียนคนที่ได้ >= 50 ลงไฟล์ passed.txt
with open("raw_scores.txt", "r", encoding="utf-8") as fin:
    lines = fin.readlines()

with open("passed.txt", "w", encoding="utf-8") as fout:
    pass
`,
    sampleFiles: {
      'raw_scores.txt': 'Korn,75\nMint,42\nTawan,50\nBow,88\n',
    },
    testCases: [
      {
        id: 'tc1',
        label: 'สร้างไฟล์ passed.txt ชุดที่ 1',
        files: { 'raw_scores.txt': 'Korn,75\nMint,42\nTawan,50\nBow,88\n' },
        expectedFile: {
          name: 'passed.txt',
          content: 'Korn: PASS\nTawan: PASS\nBow: PASS',
        },
      },
      {
        id: 'tc2',
        label: 'เคสซ่อน (ชุดที่ 2)',
        hidden: true,
        files: { 'raw_scores.txt': 'Aom,49\nBank,51\nCat,95\n' },
        expectedFile: {
          name: 'passed.txt',
          content: 'Bank: PASS\nCat: PASS',
        },
      },
    ],
    hints: [
      'เปิดไฟล์โหมดเขียนด้วย open("passed.txt", "w", encoding="utf-8")',
      'วนลูปแต่ละบรรทัดใน lines แยก name, score = line.strip().split(",")',
      'ถ้า float(score) >= 50: สั่ง fout.write(f"{name}: PASS\\n") (อย่าลืม \\n เพื่อขึ้นบรรทัดใหม่)',
    ],
    solutionCode: `with open("raw_scores.txt", "r", encoding="utf-8") as fin:
    lines = fin.readlines()

with open("passed.txt", "w", encoding="utf-8") as fout:
    for line in lines:
        line = line.strip()
        if not line:
            continue
        name, score = line.split(",")
        if float(score) >= 50:
            fout.write(f"{name}: PASS\\n")`,
  },

  // ================= MODULE 8: NumPy & Pandas =================
  {
    id: '22-numpy-stats',
    orderIndex: 22,
    category: '8. NumPy & Pandas',
    title: 'NumPy: หาค่าเฉลี่ยและส่วนเบี่ยงเบนมาตรฐาน',
    difficulty: 'easy',
    mode: 'data',
    packages: ['numpy'],
    points: 10,
    sourceNote: 'แนวโจทย์ W3Resource / พื้นฐาน NumPy Array',
    description: `รับชุดตัวเลขในบรรทัดเดียว (คั่นด้วยช่องว่าง) แล้วใช้ไลบรารี **NumPy** แปลงเป็น \`np.array\`

จากนั้นพิมพ์ผลลัพธ์ 2 บรรทัด (ทศนิยม 2 ตำแหน่ง):
- \`Mean: <ค่าเฉลี่ยด้วย np.mean>\`
- \`Std: <ส่วนเบี่ยงเบนมาตรฐานด้วย np.std>\`

**ตัวอย่าง**
- Input: \`10 20 30 40 50\`
- Output:
\`\`\`
Mean: 30.00
Std: 14.14
\`\`\``,
    starterCode: `import numpy as np

nums = [float(x) for x in input().split()]
arr = np.array(nums)

# คำนวณ Mean และ Std ด้วย NumPy แล้วพิมพ์ทศนิยม 2 ตำแหน่ง
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: '10 20 30 40 50',
        stdin: '10 20 30 40 50\n',
        expectedStdout: 'Mean: 30.00\nStd: 14.14',
      },
      {
        id: 'tc2',
        label: 'คะแนนสอบกลุ่มตัวอย่าง',
        stdin: '75 80 85 90 95\n',
        expectedStdout: 'Mean: 85.00\nStd: 7.07',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (เลขเท่ากันหมด)',
        hidden: true,
        stdin: '50 50 50 50\n',
        expectedStdout: 'Mean: 50.00\nStd: 0.00',
      },
    ],
    hints: [
      'เมื่อมี arr = np.array(nums) แล้ว สามารถเรียก np.mean(arr) และ np.std(arr) ได้เลย',
      'หรือเรียกเป็นเมธอด arr.mean() และ arr.std() ก็ให้ค่าเดียวกัน',
      'พิมพ์ด้วย print(f"Mean: {arr.mean():.2f}") และ print(f"Std: {arr.std():.2f}")',
    ],
    solutionCode: `import numpy as np

nums = [float(x) for x in input().split()]
arr = np.array(nums)
print(f"Mean: {np.mean(arr):.2f}")
print(f"Std: {np.std(arr):.2f}")`,
  },
  {
    id: '23-numpy-mask-axis',
    orderIndex: 23,
    category: '8. NumPy & Pandas',
    title: 'NumPy: โหลดเมทริกซ์ 2 มิติ กรองค่า & axis',
    difficulty: 'medium',
    mode: 'data',
    packages: ['numpy'],
    points: 10,
    sourceNote: 'แนวโจทย์ NumPy File Load + Axis + Boolean Indexing',
    description: `มีไฟล์ \`matrix.csv\` เก็บตารางคะแนน 2 มิติ (แต่ละแถวคือคะแนนของนิสิต 1 คน คั่นด้วย \`,\` ไม่มีหัวตาราง)

ให้ใช้ NumPy โหลดไฟล์ด้วย \`np.loadtxt("matrix.csv", delimiter=",")\` แล้วพิมพ์ 2 บรรทัด:
1. บรรทัดที่ 1: ค่าเฉลี่ยของ **แต่ละแถว** (\`axis=1\`) ปัดเศษ 2 ตำแหน่ง คั่นด้วยช่องว่าง เช่น \`80.00 65.00\`
2. บรรทัดที่ 2: จำนวนช่องทั้งหมดในตารางที่มีคะแนน **ตั้งแต่ 80 ขึ้นไป** (ใช้ Boolean Indexing เช่น \`arr >= 80\`)`,
    starterCode: `import numpy as np

arr = np.loadtxt("matrix.csv", delimiter=",")

# 1. หาค่าเฉลี่ยรายแถว (axis=1)
# 2. นับจำนวนค่าที่ >= 80
`,
    sampleFiles: {
      'matrix.csv': '80,90,70\n60,50,85\n95,88,92\n',
    },
    testCases: [
      {
        id: 'tc1',
        label: 'ตาราง 3x3',
        files: { 'matrix.csv': '80,90,70\n60,50,85\n95,88,92\n' },
        expectedStdout: '80.00 65.00 91.67\n6',
      },
      {
        id: 'tc2',
        label: 'เคสซ่อน (ตาราง 2x4)',
        hidden: true,
        files: { 'matrix.csv': '40,80,80,40\n100,90,70,60\n' },
        expectedStdout: '60.00 80.00\n4',
      },
    ],
    hints: [
      'ค่าเฉลี่ยรายแถวใช้ row_means = arr.mean(axis=1) (axis=1 คือคำนวณตามแนวนอนแต่ละแถว)',
      'นับจำนวนช่องที่ >= 80 ทำได้สั้นมากด้วย np.sum(arr >= 80) หรือ int((arr >= 80).sum())',
      'แปลง row_means เป็นข้อความทศนิยม 2 ตำแหน่งคั่นด้วยช่องว่าง: " ".join(f"{m:.2f}" for m in row_means)',
    ],
    solutionCode: `import numpy as np

arr = np.loadtxt("matrix.csv", delimiter=",")
row_means = arr.mean(axis=1)
high_count = int(np.sum(arr >= 80))
print(" ".join(f"{m:.2f}" for m in row_means))
print(high_count)`,
  },
  {
    id: '24-pandas-sales',
    orderIndex: 24,
    category: '8. NumPy & Pandas',
    title: 'Pandas: อ่าน sales.csv กรองหมวดและรวมยอดขาย',
    difficulty: 'easy',
    mode: 'data',
    packages: ['pandas'],
    points: 10,
    sourceNote: 'แนวโจทย์ Pandas DataFrame Filtering (W3Resource / Kaggle)',
    description: `มีไฟล์ \`sales.csv\` มีคอลัมน์ \`product,category,price,qty\`

ให้ใช้ **Pandas** ดำเนินการดังนี้:
1. อ่านไฟล์ด้วย \`pd.read_csv("sales.csv")\`
2. สร้างคอลัมน์หรือคำนวณยอดขายแต่ละรายการ = \`price * qty\`
3. กรองเอาเฉพาะรายการในหมวด \`category == "Drink"\`
4. พิมพ์ **ยอดขายรวมของหมวด Drink** เป็นทศนิยม 2 ตำแหน่ง รูปแบบ \`Drink Total: XX.XX\``,
    starterCode: `import pandas as pd

df = pd.read_csv("sales.csv")

# กรองเฉพาะหมวด Drink และหายอดขายรวม (price * qty)
`,
    sampleFiles: {
      'sales.csv': 'product,category,price,qty\nLatte,Drink,65,3\nCroissant,Food,55,2\nGreenTea,Drink,60,4\nSandwich,Food,45,3\nWater,Drink,15,5\n',
    },
    testCases: [
      {
        id: 'tc1',
        label: 'ข้อมูลร้านกาแฟชุดที่ 1',
        files: {
          'sales.csv':
            'product,category,price,qty\nLatte,Drink,65,3\nCroissant,Food,55,2\nGreenTea,Drink,60,4\nSandwich,Food,45,3\nWater,Drink,15,5\n',
        },
        expectedStdout: 'Drink Total: 510.00',
      },
      {
        id: 'tc2',
        label: 'เคสซ่อน (มีราคาทศนิยม)',
        hidden: true,
        files: {
          'sales.csv':
            'product,category,price,qty\nCola,Drink,22.5,4\nCake,Food,95,2\nJuice,Drink,35,2\n',
        },
        expectedStdout: 'Drink Total: 160.00',
      },
    ],
    hints: [
      'เพิ่มคอลัมน์ยอดขายได้ง่ายๆ ด้วย df["total"] = df["price"] * df["qty"]',
      'กรองเฉพาะหมวด Drink ด้วย drinks = df[df["category"] == "Drink"]',
      'หาผลรวมด้วย drinks["total"].sum() แล้วพิมพ์ print(f"Drink Total: {total:.2f}")',
    ],
    solutionCode: `import pandas as pd

df = pd.read_csv("sales.csv")
df["total"] = df["price"] * df["qty"]
drink_total = df[df["category"] == "Drink"]["total"].sum()
print(f"Drink Total: {drink_total:.2f}")`,
  },
  {
    id: '25-pandas-groupby-clean',
    orderIndex: 25,
    category: '8. NumPy & Pandas',
    title: 'Pandas: จัดการค่าว่าง (fillna) และ GroupBy หาค่าเฉลี่ย',
    difficulty: 'medium',
    mode: 'data',
    packages: ['pandas'],
    points: 10,
    sourceNote: 'แนวโจทย์ข้อสอบ Data Prep ด้วย Pandas (fillna + groupby)',
    description: `มีไฟล์ \`exam.csv\` เก็บคะแนนสอบนิสิตต่างคณะ มีคอลัมน์ \`name,major,score\` โดยบางคนขาดสอบทำให้ช่อง \`score\` เป็นค่าว่าง (\`NaN\`)

ให้ใช้ **Pandas** ทำตามขั้นตอนนี้:
1. อ่านไฟล์ \`exam.csv\`
2. แทนที่ค่าว่างในคอลัมน์ \`score\` ด้วย \`0\` (\`fillna(0)\`)
3. จัดกลุ่มตามสาขา (\`major\`) แล้วหา **ค่าเฉลี่ยคะแนน** ของแต่ละสาขา
4. พิมพ์ผลลัพธ์ **เรียงตามชื่อสาขา A–Z** ในรูปแบบ \`ชื่อสาขา: ค่าเฉลี่ย (ทศนิยม 2 ตำแหน่ง)\` บรรทัดละ 1 สาขา

**ตัวอย่าง Output:**
\`\`\`
ACC: 75.00
BA: 45.00
ECON: 80.00
\`\`\``,
    starterCode: `import pandas as pd

df = pd.read_csv("exam.csv")

# 1. แทนค่าว่างในคอลัมน์ score ด้วย 0
# 2. groupby('major')['score'].mean()
# 3. พิมพ์แต่ละสาขาเรียงตาม A-Z
`,
    sampleFiles: {
      'exam.csv': 'name,major,score\nAom,BA,90\nBeam,BA,\nCat,ACC,70\nDome,ACC,80\nEve,ECON,80\n',
    },
    testCases: [
      {
        id: 'tc1',
        label: 'ชุดข้อมูลสอบ 3 สาขา',
        files: {
          'exam.csv': 'name,major,score\nAom,BA,90\nBeam,BA,\nCat,ACC,70\nDome,ACC,80\nEve,ECON,80\n',
        },
        expectedStdout: 'ACC: 75.00\nBA: 45.00\nECON: 80.00',
      },
      {
        id: 'tc2',
        label: 'เคสซ่อน (มี NaN หลายแถว)',
        hidden: true,
        files: {
          'exam.csv': 'name,major,score\nN1,LAW,\nN2,LAW,60\nN3,MED,90\nN4,MED,80\nN5,MED,70\n',
        },
        expectedStdout: 'LAW: 30.00\nMED: 80.00',
      },
    ],
    hints: [
      'แทนค่าว่างด้วย df["score"] = df["score"].fillna(0)',
      'จัดกลุ่มหาค่าเฉลี่ยด้วย summary = df.groupby("major")["score"].mean() (Pandas จะเรียงชื่อกลุ่มตาม A-Z ให้อัตโนมัติ)',
      'วนลูปพิมพ์แต่ละกลุ่ม: for major, avg in summary.items(): print(f"{major}: {avg:.2f}")',
    ],
    solutionCode: `import pandas as pd

df = pd.read_csv("exam.csv")
df["score"] = df["score"].fillna(0)
summary = df.groupby("major")["score"].mean()
for major, avg in summary.items():
    print(f"{major}: {avg:.2f}")`,
  },
];
