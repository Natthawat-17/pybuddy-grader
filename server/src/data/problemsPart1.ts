import type { Problem } from '../types.js';

export const problemsPart1: Problem[] = [
  // ================= MODULE 1: Basics & I/O =================
  {
    id: '01-greeting-age',
    orderIndex: 1,
    category: '1. Basics & I/O',
    title: 'ทักทายและคำนวณอายุ',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์พื้นฐาน Python 101 (รับค่าและแสดงผล)',
    description: `เขียนโปรแกรมรับข้อมูล 2 บรรทัดจากผู้ใช้:
1. บรรทัดที่ 1: **ชื่อ** (ข้อความ)
2. บรรทัดที่ 2: **ปีเกิด (พ.ศ.)** (จำนวนเต็ม)

ให้คำนวณอายุโดยกำหนดให้ปีปัจจุบันคือ **พ.ศ. 2569** แล้วพิมพ์ข้อความรูปแบบ:
\`Hello <ชื่อ>, you are <อายุ> years old.\`

**ตัวอย่าง**
- Input:
\`\`\`
Somchai
2549
\`\`\`
- Output:
\`\`\`
Hello Somchai, you are 20 years old.
\`\`\``,
    starterCode: `# รับชื่อและปีเกิด (พ.ศ.) จากผู้ใช้
name = input()
birth_year = int(input())

# คำนวณอายุจากปี 2569 แล้วพิมพ์ผลลัพธ์
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1 (Somchai)',
        stdin: 'Somchai\n2549\n',
        expectedStdout: 'Hello Somchai, you are 20 years old.',
      },
      {
        id: 'tc2',
        label: 'ตัวอย่างที่ 2 (Ploy)',
        stdin: 'Ploy\n2550\n',
        expectedStdout: 'Hello Ploy, you are 19 years old.',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (อายุน้อย)',
        hidden: true,
        stdin: 'Mint\n2560\n',
        expectedStdout: 'Hello Mint, you are 9 years old.',
      },
    ],
    hints: [
      'ใช้ 2569 ลบด้วยปีเกิด (birth_year) เพื่อหาอายุ อย่าลืมว่า input() คืนค่าเป็นข้อความ จึงต้องแปลงเป็นตัวเลขด้วย int() ก่อนคำนวณ',
      'ใช้ f-string ช่วยจัดรูปแบบข้อความได้ง่ายมาก เช่น print(f"Hello {name}, you are {age} years old.")',
      'age = 2569 - birth_year แล้วสั่ง print(f"Hello {name}, you are {age} years old.") ระวังเครื่องหมายจุลภาค (,) และจุด (.) ท้ายประโยคให้ตรงเป๊ะ',
    ],
    solutionCode: `name = input()
birth_year = int(input())
age = 2569 - birth_year
print(f"Hello {name}, you are {age} years old.")`,
  },
  {
    id: '02-bmi-calc',
    orderIndex: 2,
    category: '1. Basics & I/O',
    title: 'คำนวณค่าดัชนีมวลกาย (BMI)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 / CMU 204101 (Arithmetic & Formatting)',
    description: `เขียนโปรแกรมรับค่า **น้ำหนัก (กิโลกรัม)** และ **ส่วนสูง (เมตร)** เป็นเลขทศนิยม (คนละบรรทัด)

คำนวณค่า BMI จากสูตร:
\`BMI = weight / (height ** 2)\`

แล้วพิมพ์ผลลัพธ์รูปแบบ \`BMI = XX.XX\` โดยแสดงทศนิยม **2 ตำแหน่ง**

**ตัวอย่าง**
- Input:
\`\`\`
60
1.65
\`\`\`
- Output:
\`\`\`
BMI = 22.04
\`\`\``,
    starterCode: `weight = float(input())
height = float(input())

# คำนวณ BMI และพิมพ์ทศนิยม 2 ตำแหน่ง
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1',
        stdin: '60\n1.65\n',
        expectedStdout: 'BMI = 22.04',
      },
      {
        id: 'tc2',
        label: 'ตัวอย่างที่ 2',
        stdin: '72.5\n1.75\n',
        expectedStdout: 'BMI = 23.67',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (ลงตัว .00)',
        hidden: true,
        stdin: '50\n1.60\n',
        expectedStdout: 'BMI = 19.53',
      },
    ],
    hints: [
      'ใน Python เครื่องหมายยกกำลังคือ ** เช่น height ** 2 และต้องรับค่าด้วย float(input()) เพื่อรองรับทศนิยม',
      'การพิมพ์ทศนิยม 2 ตำแหน่งด้วย f-string ทำได้โดยเขียน {bmi:.2f}',
      'bmi = weight / (height ** 2) จากนั้นพิมพ์ print(f"BMI = {bmi:.2f}")',
    ],
    solutionCode: `weight = float(input())
height = float(input())
bmi = weight / (height ** 2)
print(f"BMI = {bmi:.2f}")`,
  },
  {
    id: '03-time-convert',
    orderIndex: 3,
    category: '1. Basics & I/O',
    title: 'แปลงวินาทีเป็น ชั่วโมง:นาที:วินาที',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 (การหารเอาส่วน // และหารเอาเศษ %)',
    description: `รับจำนวนเต็ม 1 ค่าแทนจำนวน **วินาทีทั้งหมด**
ให้แปลงเป็น **ชั่วโมง นาที และวินาที** แล้วพิมพ์รูปแบบ \`H:M:S\` (ไม่ต้องเติมเลข 0 ข้างหน้า)

**ตัวอย่าง**
- Input: \`3665\`
- Output: \`1:1:5\` (เพราะ 3665 วินาที = 1 ชั่วโมง 1 นาที 5 วินาที)`,
    starterCode: `total_sec = int(input())

# ใช้ // (หารปัดเศษทิ้ง) และ % (หารเอาเศษ)
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1 (3665 วิ)',
        stdin: '3665\n',
        expectedStdout: '1:1:5',
      },
      {
        id: 'tc2',
        label: 'ตัวอย่างที่ 2 (125 วิ)',
        stdin: '125\n',
        expectedStdout: '0:2:5',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (7200 วิ)',
        hidden: true,
        stdin: '7200\n',
        expectedStdout: '2:0:0',
      },
    ],
    hints: [
      '1 ชั่วโมงมี 3600 วินาที และ 1 นาทีมี 60 วินาที',
      'hours = total_sec // 3600, เศษวินาทีที่เหลือคือ rem = total_sec % 3600 แล้วค่อยหา minutes = rem // 60 และ seconds = rem % 60',
      'พิมพ์ด้วย print(f"{hours}:{minutes}:{seconds}")',
    ],
    solutionCode: `total_sec = int(input())
hours = total_sec // 3600
rem = total_sec % 3600
minutes = rem // 60
seconds = rem % 60
print(f"{hours}:{minutes}:{seconds}")`,
  },

  // ================= MODULE 2: Conditions =================
  {
    id: '04-grade-calc',
    orderIndex: 4,
    category: '2. Conditions (if/else)',
    title: 'โปรแกรมตัดเกรด A–F',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์มาตรฐาน Python เบื้องต้น (if / elif / else)',
    description: `รับคะแนนสอบเป็นตัวเลข (0–100) แล้วพิมพ์เกรดตามเกณฑ์ต่อไปนี้:
- คะแนนตั้งแต่ **80 ขึ้นไป** → \`A\`
- คะแนน **70–79** → \`B\`
- คะแนน **60–69** → \`C\`
- คะแนน **50–59** → \`D\`
- คะแนน **น้อยกว่า 50** → \`F\`

**ตัวอย่าง**
- Input: \`75\` → Output: \`B\``,
    starterCode: `score = float(input())

# เขียนเงื่อนไข if / elif / else เพื่อพิมพ์เกรด
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'เกรด A (85)', stdin: '85\n', expectedStdout: 'A' },
      { id: 'tc2', label: 'เกรด B (70 ขอบล่าง)', stdin: '70\n', expectedStdout: 'B' },
      { id: 'tc3', label: 'เกรด C (65.5)', stdin: '65.5\n', expectedStdout: 'C' },
      { id: 'tc4', label: 'เกรด D (50)', hidden: true, stdin: '50\n', expectedStdout: 'D' },
      { id: 'tc5', label: 'เกรด F (49.9)', hidden: true, stdin: '49.9\n', expectedStdout: 'F' },
    ],
    hints: [
      'เริ่มเช็กจากเงื่อนไขที่สูงที่สุด (score >= 80) ไล่ลงมาเรื่อยๆ ด้วย elif จะเขียนสั้นและไม่สับสน',
      'โครงสร้าง: if score >= 80: print("A") ตามด้วย elif score >= 70: ... จนจบด้วย else: print("F")',
      'อย่าลืมเครื่องหมาย : ท้ายบรรทัด if/elif/else และย่อหน้า 4 ช่องก่อนคำสั่ง print',
    ],
    solutionCode: `score = float(input())
if score >= 80:
    print("A")
elif score >= 70:
    print("B")
elif score >= 60:
    print("C")
elif score >= 50:
    print("D")
else:
    print("F")`,
  },
  {
    id: '05-leap-year',
    orderIndex: 5,
    category: '2. Conditions (if/else)',
    title: 'เช็กปีอธิกสุรทิน (Leap Year)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 / CMU 204101 (Boolean Logic)',
    description: `รับปี **คริสต์ศักราช (ค.ศ.)** เป็นจำนวนเต็ม แล้วตรวจสอบว่าเป็นปีอธิกสุรทิน (เดือน ก.พ. มี 29 วัน) หรือไม่

**กฎของปีอธิกสุรทิน:**
- หารด้วย 400 ลงตัว → เป็น Leap Year
- หรือ (หารด้วย 4 ลงตัว **และ** หารด้วย 100 ไม่ลงตัว) → เป็น Leap Year
- นอกเหนือจากนั้น → ไม่เป็น

ถ้าใช่ให้พิมพ์ \`Leap Year\` ถ้าไม่ใช่ให้พิมพ์ \`Not Leap Year\``,
    starterCode: `year = int(input())

# ตรวจสอบเงื่อนไขปีอธิกสุรทิน
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'ปี 2024 (หาร 4 ลงตัว)', stdin: '2024\n', expectedStdout: 'Leap Year' },
      { id: 'tc2', label: 'ปี 1900 (หาร 100 ลงตัวแต่ไม่ลง 400)', stdin: '1900\n', expectedStdout: 'Not Leap Year' },
      { id: 'tc3', label: 'ปี 2000 (หาร 400 ลงตัว)', hidden: true, stdin: '2000\n', expectedStdout: 'Leap Year' },
      { id: 'tc4', label: 'ปี 2023', hidden: true, stdin: '2023\n', expectedStdout: 'Not Leap Year' },
    ],
    hints: [
      'การเช็กว่าหารลงตัวใน Python ใช้ year % 4 == 0 และการเช็กว่าหารไม่ลงตัวใช้ year % 100 != 0',
      'เชื่อมเงื่อนไขด้วย or และ and: if (year % 400 == 0) or (year % 4 == 0 and year % 100 != 0):',
      'ถ้าเงื่อนไขเป็นจริงพิมพ์ "Leap Year" นอกนั้นพิมพ์ "Not Leap Year"',
    ],
    solutionCode: `year = int(input())
if (year % 400 == 0) or (year % 4 == 0 and year % 100 != 0):
    print("Leap Year")
else:
    print("Not Leap Year")`,
  },
  {
    id: '06-parking-fee',
    orderIndex: 6,
    category: '2. Conditions (if/else)',
    title: 'คำนวณค่าจอดรถแบบขั้นบันได',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ข้อสอบกลางภาค Python นอกสายคอม',
    description: `รับจำนวน **ชั่วโมงที่จอดรถ** เป็นจำนวนเต็มบวก แล้วคำนวณค่าจอดรถตามเงื่อนไข:
- จอด **1 ชั่วโมงแรก**: ฟรี (0 บาท)
- ชั่วโมงที่ **2 ถึง 3**: ชั่วโมงละ **20 บาท**
- ชั่วโมงที่ **4 เป็นต้นไป**: ชั่วโมงละ **30 บาท**

ให้พิมพ์ตัวเลขค่าจอดรถรวม (จำนวนเต็ม)

**ตัวอย่าง**
- จอด \`1\` ชม. → \`0\`
- จอด \`3\` ชม. → \`40\` (ชม.1 ฟรี + ชม.2-3 อีก 2 ชม. × 20)
- จอด \`5\` ชม. → \`100\` (0 + 40 + อีก 2 ชม. × 30)`,
    starterCode: `hours = int(input())

# คำนวณค่าจอดรถตามช่วงชั่วโมง
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'จอด 1 ชั่วโมง (ฟรี)', stdin: '1\n', expectedStdout: '0' },
      { id: 'tc2', label: 'จอด 3 ชั่วโมง', stdin: '3\n', expectedStdout: '40' },
      { id: 'tc3', label: 'จอด 5 ชั่วโมง', stdin: '5\n', expectedStdout: '100' },
      { id: 'tc4', label: 'จอด 2 ชั่วโมง', hidden: true, stdin: '2\n', expectedStdout: '20' },
      { id: 'tc5', label: 'จอด 10 ชั่วโมง', hidden: true, stdin: '10\n', expectedStdout: '250' },
    ],
    hints: [
      'แบ่งกรณีออกเป็น 3 ช่วง: hours <= 1, hours <= 3, และ hours > 3',
      'ช่วงที่ 2: fee = (hours - 1) * 20 ส่วนช่วงที่ 3: คิด 2 ชม.แรกที่เสียเงิน = 40 บาท บวกกับ (hours - 3) * 30',
      'เมื่อได้ค่า fee แล้วพิมพ์ด้วย print(fee)',
    ],
    solutionCode: `hours = int(input())
if hours <= 1:
    fee = 0
elif hours <= 3:
    fee = (hours - 1) * 20
else:
    fee = 40 + (hours - 3) * 30
print(fee)`,
  },

  // ================= MODULE 3: Loops =================
  {
    id: '07-multiplication',
    orderIndex: 7,
    category: '3. Loops (for/while)',
    title: 'ตารางสูตรคูณแม่ N',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์พื้นฐาน Loop (for + range)',
    description: `รับจำนวนเต็ม \`n\` 1 ค่า แล้วพิมพ์สูตรคูณแม่ \`n\` ตั้งแต่คูณ 1 ถึงคูณ 12 ในรูปแบบ:
\`n x i = ผลคูณ\`

**ตัวอย่าง (Input: 2)**
\`\`\`
2 x 1 = 2
2 x 2 = 4
...
2 x 12 = 24
\`\`\``,
    starterCode: `n = int(input())

# ใช้ for i in range(1, 13): เพื่อพิมพ์สูตรคูณ
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'แม่ 2',
        stdin: '2\n',
        expectedStdout: Array.from({ length: 12 }, (_, idx) => `2 x ${idx + 1} = ${2 * (idx + 1)}`).join('\n'),
      },
      {
        id: 'tc2',
        label: 'แม่ 7',
        hidden: true,
        stdin: '7\n',
        expectedStdout: Array.from({ length: 12 }, (_, idx) => `7 x ${idx + 1} = ${7 * (idx + 1)}`).join('\n'),
      },
    ],
    hints: [
      'range(1, 13) จะสร้างตัวเลขตั้งแต่ 1 ถึง 12 (ไม่รวมตัวสุดท้ายคือ 13)',
      'ภายในลูปสั่ง print(f"{n} x {i} = {n * i}")',
      'สังเกตช่องว่างรอบตัว x และเครื่องหมาย = ให้ตรงกับตัวอย่าง',
    ],
    solutionCode: `n = int(input())
for i in range(1, 13):
    print(f"{n} x {i} = {n * i}")`,
  },
  {
    id: '08-sentinel-sum',
    orderIndex: 8,
    category: '3. Loops (for/while)',
    title: 'หาผลรวมจนกว่าจะพิมพ์ -1',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 (Sentinel While Loop)',
    description: `เขียนโปรแกรมรับตัวเลขจำนวนเต็มทีละบรรทัดไปเรื่อยๆ **จนกว่าผู้ใช้จะพิมพ์ \`-1\`** จึงหยุดรับค่า (ไม่นับ \`-1\` รวมเข้าไปด้วย)

จากนั้นพิมพ์ 2 บรรทัด:
- บรรทัดที่ 1: \`Count: <จำนวนตัวเลขที่รับเข้ามา>\`
- บรรทัดที่ 2: \`Sum: <ผลรวมของตัวเลขทั้งหมด>\`

**ตัวอย่าง**
- Input:
\`\`\`
10
20
5
-1
\`\`\`
- Output:
\`\`\`
Count: 3
Sum: 35
\`\`\``,
    starterCode: `total = 0
count = 0

# ใช้ while True: รับค่าไปเรื่อยๆ ถ้าเจอ -1 ให้ break
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1 (3 ตัวเลข)',
        stdin: '10\n20\n5\n-1\n',
        expectedStdout: 'Count: 3\nSum: 35',
      },
      {
        id: 'tc2',
        label: 'พิมพ์ -1 ทันที',
        stdin: '-1\n',
        expectedStdout: 'Count: 0\nSum: 0',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (มีเลข 0 ปนอยู่)',
        hidden: true,
        stdin: '0\n15\n25\n-1\n',
        expectedStdout: 'Count: 3\nSum: 40',
      },
    ],
    hints: [
      'สร้างตัวแปร total = 0 และ count = 0 ไว้นอกลูปก่อน จากนั้นใช้ while True:',
      'ในลูปรับ x = int(input()) แล้วเช็กทันทีว่า if x == -1: break ก่อนที่จะบวกค่าเข้า total และ count',
      'หลังจบ while loop ค่อยสั่ง print(f"Count: {count}") และ print(f"Sum: {total}")',
    ],
    solutionCode: `total = 0
count = 0
while True:
    x = int(input())
    if x == -1:
        break
    total += x
    count += 1
print(f"Count: {count}")
print(f"Sum: {total}")`,
  },
  {
    id: '09-star-triangle',
    orderIndex: 9,
    category: '3. Loops (for/while)',
    title: 'วาดสามเหลี่ยมดาว',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์พื้นฐาน Loop Pattern',
    description: `รับจำนวนเต็มบวก \`n\` แล้วพิมพ์รูปสามเหลี่ยมดาว \`*\` สูง \`n\` แถว โดยแถวที่ 1 มีดาว 1 ดวง แถวที่ 2 มี 2 ดวง ไปเรื่อยๆ จนถึง \`n\` ดวง

**ตัวอย่าง (Input: 4)**
\`\`\`
*
**
***
****
\`\`\``,
    starterCode: `n = int(input())

# พิมพ์ดาวตั้งแต่ 1 ถึง n ดวง
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'สูง 4 แถว', stdin: '4\n', expectedStdout: '*\n**\n***\n****' },
      { id: 'tc2', label: 'สูง 1 แถว', stdin: '1\n', expectedStdout: '*' },
      { id: 'tc3', label: 'สูง 6 แถว', hidden: true, stdin: '6\n', expectedStdout: '*\n**\n***\n****\n*****\n******' },
    ],
    hints: [
      'ใน Python เราสามารถคูณข้อความด้วยตัวเลขได้ เช่น "*" * 3 จะได้ "***"',
      'ใช้ลูป for i in range(1, n + 1):',
      'ในลูปสั่ง print("*" * i)',
    ],
    solutionCode: `n = int(input())
for i in range(1, n + 1):
    print("*" * i)`,
  },

  // ================= MODULE 4: Strings & Lists =================
  {
    id: '10-vowel-reverse',
    orderIndex: 10,
    category: '4. Strings & Lists',
    title: 'นับสระและกลับหลังข้อความ',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 / CMU 204111 (String Slicing)',
    description: `รับข้อความภาษาอังกฤษ 1 บรรทัด ให้พิมพ์ผลลัพธ์ 2 บรรทัด:
1. จำนวน **สระภาษาอังกฤษ** (\`a, e, i, o, u\` นับทั้งตัวพิมพ์เล็กและตัวพิมพ์ใหญ่)
2. ข้อความที่ **กลับจากหลังไปหน้า**

**ตัวอย่าง**
- Input: \`Python\`
- Output:
\`\`\`
1
nohtyP
\`\`\``,
    starterCode: `text = input()

# นับสระ (a, e, i, o, u) และกลับข้อความ
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'Python', stdin: 'Python\n', expectedStdout: '1\nnohtyP' },
      { id: 'tc2', label: 'Hello World (มีตัวพิมพ์ใหญ่)', stdin: 'Hello World\n', expectedStdout: '3\ndlroW olleH' },
      { id: 'tc3', label: 'AEIOU', hidden: true, stdin: 'AEIOU\n', expectedStdout: '5\nUOIEA' },
    ],
    hints: [
      'แปลงข้อความเป็นตัวพิมพ์เล็กก่อนด้วย text.lower() หรือเช็กว่า ch in "aeiouAEIOU"',
      'วิธีกลับข้อความที่สั้นที่สุดใน Python คือ Slicing: text[::-1]',
      'วนลูป for ch in text: ถ้า ch in "aeiouAEIOU": count += 1 แล้วพิมพ์ count กับ text[::-1]',
    ],
    solutionCode: `text = input()
count = 0
for ch in text:
    if ch in "aeiouAEIOU":
        count += 1
print(count)
print(text[::-1])`,
  },
  {
    id: '11-score-stats',
    orderIndex: 11,
    category: '4. Strings & Lists',
    title: 'หาค่าสูงสุด ต่ำสุด และค่าเฉลี่ยจาก List',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 (split & List Statistics)',
    description: `รับชุดคะแนนหลายตัวใน **บรรทัดเดียว** คั่นด้วยช่องว่าง (เช่น \`75 80 92 64 88\`)

ให้แปลงเป็น List ของตัวเลข แล้วพิมพ์ 3 บรรทัด:
- \`Max: <ค่ามากสุด>\` (ทศนิยม 2 ตำแหน่ง)
- \`Min: <ค่าน้อยสุด>\` (ทศนิยม 2 ตำแหน่ง)
- \`Avg: <ค่าเฉลี่ย>\` (ทศนิยม 2 ตำแหน่ง)

**ตัวอย่าง**
- Input: \`70 80 90\`
- Output:
\`\`\`
Max: 90.00
Min: 70.00
Avg: 80.00
\`\`\``,
    starterCode: `raw = input().split()
# แปลงข้อความใน raw ให้เป็น list ของ float
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: '3 คะแนน',
        stdin: '70 80 90\n',
        expectedStdout: 'Max: 90.00\nMin: 70.00\nAvg: 80.00',
      },
      {
        id: 'tc2',
        label: '5 คะแนน (มีทศนิยม)',
        stdin: '65.5 82 91.5 74 88\n',
        expectedStdout: 'Max: 91.50\nMin: 65.50\nAvg: 80.20',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (1 คะแนน)',
        hidden: true,
        stdin: '100\n',
        expectedStdout: 'Max: 100.00\nMin: 100.00\nAvg: 100.00',
      },
    ],
    hints: [
      'แปลงทุกตัวใน raw เป็น float ด้วย List Comprehension: scores = [float(x) for x in raw]',
      'Python มีฟังก์ชันสำเร็จรูปสำหรับ List คือ max(scores), min(scores), sum(scores) และ len(scores)',
      'ค่าเฉลี่ยคือ avg = sum(scores) / len(scores) แล้วพิมพ์ด้วย :.2f ทั้ง 3 บรรทัด',
    ],
    solutionCode: `raw = input().split()
scores = [float(x) for x in raw]
print(f"Max: {max(scores):.2f}")
print(f"Min: {min(scores):.2f}")
print(f"Avg: {sum(scores) / len(scores):.2f}")`,
  },
  {
    id: '12-filter-sort-names',
    orderIndex: 12,
    category: '4. Strings & Lists',
    title: 'คัดกรองและเรียงลำดับรายชื่อ',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์พื้นฐาน String + List (strip, filter, sort)',
    description: `รับรายชื่อหลายคนในบรรทัดเดียว คั่นด้วยเครื่องหมายจุลภาค \`,\` (อาจมีช่องว่างหน้า-หลังชื่อปนมาด้วย เช่น \`Ann, Somchai, Bo, Mali, Keng\`)

ให้ดำเนินการดังนี้:
1. ตัดช่องว่างหัว-ท้ายของแต่ละชื่อออก (\`.strip()\`)
2. คัดเฉพาะชื่อที่มีความยาว **ตั้งแต่ 4 ตัวอักษรขึ้นไป**
3. เรียงลำดับตามตัวอักษร A–Z
4. พิมพ์ชื่อที่ผ่านเกณฑ์เชื่อมด้วย \`, \` (ถ้าไม่มีชื่อใดผ่านเกณฑ์เลย ให้พิมพ์ \`None\`)

**ตัวอย่าง**
- Input: \`Ann, Somchai, Bo, Mali, Keng\`
- Output: \`Keng, Mali, Somchai\``,
    starterCode: `line = input()

# แยกชื่อด้วย split(',') ตัดช่องว่าง คัดความยาว >= 4 แล้วเรียงลำดับ
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1',
        stdin: 'Ann, Somchai, Bo, Mali, Keng\n',
        expectedStdout: 'Keng, Mali, Somchai',
      },
      {
        id: 'tc2',
        label: 'ไม่มีชื่อที่ผ่านเกณฑ์',
        stdin: 'Bo, Jo, Ann\n',
        expectedStdout: 'None',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (ไม่มีช่องว่างหลังจุลภาค)',
        hidden: true,
        stdin: 'Zebra,Cat,Apple,Dog,Bear\n',
        expectedStdout: 'Apple, Bear, Zebra',
      },
    ],
    hints: [
      'แยกคำด้วย line.split(",") จากนั้นวนลูปทำความสะอาดแต่ละชื่อด้วย name.strip()',
      'เช็กความยาวด้วย len(clean_name) >= 4 ถ้าผ่านให้ .append() ใส่ list ใหม่ แล้วสั่ง result.sort()',
      'ถ้า len(result) == 0 ให้พิมพ์ "None" นอกนั้นพิมพ์ ", ".join(result)',
    ],
    solutionCode: `line = input()
result = []
for part in line.split(","):
    name = part.strip()
    if len(name) >= 4:
        result.append(name)
result.sort()
if len(result) == 0:
    print("None")
else:
    print(", ".join(result))`,
  },

  // ================= MODULE 5: Dictionary & Set =================
  {
    id: '13-word-count',
    orderIndex: 13,
    category: '5. Dictionary & Set',
    title: 'นับความถี่คำในประโยค',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์มาตรฐาน Dictionary (Word Frequency)',
    description: `รับประโยคภาษาอังกฤษ 1 บรรทัด (คำคั่นด้วยช่องว่าง)
ให้นับว่าแต่ละคำปรากฏกี่ครั้ง โดย **ไม่สนใจตัวพิมพ์เล็ก-ใหญ่** (แปลงเป็นตัวพิมพ์เล็กทั้งหมดก่อน)

แล้วพิมพ์ผลลัพธ์ **เรียงตามลำดับตัวอักษร A–Z** ในรูปแบบ \`คำ: จำนวน\` บรรทัดละ 1 คำ

**ตัวอย่าง**
- Input: \`Apple banana apple orange Banana apple\`
- Output:
\`\`\`
apple: 3
banana: 2
orange: 1
\`\`\``,
    starterCode: `words = input().lower().split()
counts = {}

# นับจำนวนแต่ละคำเก็บใน dictionary counts
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ผลไม้',
        stdin: 'Apple banana apple orange Banana apple\n',
        expectedStdout: 'apple: 3\nbanana: 2\norange: 1',
      },
      {
        id: 'tc2',
        label: 'คำเดียวซ้ำกัน',
        stdin: 'Py py PY\n',
        expectedStdout: 'py: 3',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน',
        hidden: true,
        stdin: 'cat dog bird dog cat cat\n',
        expectedStdout: 'bird: 1\ncat: 3\ndog: 2',
      },
    ],
    hints: [
      'ในลูป for w in words: ถ้า w อยู่ใน counts แล้วให้บวก 1 ถ้ายังไม่มีให้กำหนดเป็น 1 (หรือใช้ counts[w] = counts.get(w, 0) + 1)',
      'การวนลูปพิมพ์ key แบบเรียงตามตัวอักษรทำได้ด้วย for w in sorted(counts):',
      'สั่ง print(f"{w}: {counts[w]}") ภายในลูป sorted(counts)',
    ],
    solutionCode: `words = input().lower().split()
counts = {}
for w in words:
    counts[w] = counts.get(w, 0) + 1
for w in sorted(counts):
    print(f"{w}: {counts[w]}")`,
  },
  {
    id: '14-mini-dict',
    orderIndex: 14,
    category: '5. Dictionary & Set',
    title: 'พจนานุกรมคำศัพท์อย่างง่าย',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์มหาวิทยาลัย (Dictionary Lookup)',
    description: `รับข้อมูลดังนี้:
- บรรทัดที่ 1: จำนวนคำศัพท์ \`n\`
- อีก \`n\` บรรทัดถัดมา: คู่คำศัพท์รูปแบบ \`คำอังกฤษ คำไทย\` (คั่นด้วยช่องว่าง)
- บรรทัดสุดท้าย: คำอังกฤษที่ต้องการค้นหา

ถ้าพบคำศัพท์ในพจนานุกรมให้พิมพ์ **คำแปลภาษาไทย** ถ้าไม่พบให้พิมพ์ \`Not found\`

**ตัวอย่าง**
- Input:
\`\`\`
3
cat แมว
dog หมา
bird นก
dog
\`\`\`
- Output: \`หมา\``,
    starterCode: `n = int(input())
vocab = {}

# รับคำศัพท์ n คู่เก็บใน vocab แล้วค้นหาคำในบรรทัดสุดท้าย
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ค้นหาเจอ (dog)',
        stdin: '3\ncat แมว\ndog หมา\nbird นก\ndog\n',
        expectedStdout: 'หมา',
      },
      {
        id: 'tc2',
        label: 'ค้นหาไม่เจอ (fish)',
        stdin: '2\napple แอปเปิล\nbook หนังสือ\nfish\n',
        expectedStdout: 'Not found',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน',
        hidden: true,
        stdin: '3\npython ไพทอน\ndata ข้อมูล\ncode โค้ด\ndata\n',
        expectedStdout: 'ข้อมูล',
      },
    ],
    hints: [
      'วนลูป n รอบ รับค่า eng, thai = input().split() แล้วเก็บลง vocab[eng] = thai',
      'รับคำที่ต้องการค้นหา query = input().strip()',
      'ใช้ vocab.get(query, "Not found") เพื่อดึงค่าพร้อมข้อความสำรองกรณีไม่พบคำศัพท์',
    ],
    solutionCode: `n = int(input())
vocab = {}
for _ in range(n):
    eng, thai = input().split()
    vocab[eng] = thai
query = input().strip()
print(vocab.get(query, "Not found"))`,
  },
  {
    id: '15-common-subjects',
    orderIndex: 15,
    category: '5. Dictionary & Set',
    title: 'หาวิชาที่เพื่อนสองคนลงเรียนตรงกัน (Set)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ Python 101 (Set Intersection)',
    description: `รับรหัสวิชาของเพื่อน 2 คน (คนละบรรทัด คั่นแต่ละวิชาด้วยช่องว่าง)
ให้หาว่ามีวิชาใดบ้างที่ **ทั้งสองคนลงเรียนเหมือนกัน**

ให้พิมพ์รหัสวิชาที่ตรงกัน **เรียงตามตัวอักษร** คั่นด้วยช่องว่าง (ถ้าไม่มีวิชาตรงกันเลย ให้พิมพ์ \`None\`)

**ตัวอย่าง**
- Input:
\`\`\`
MATH101 ENG101 PY101 STAT101
PY101 BIO101 MATH101
\`\`\`
- Output: \`MATH101 PY101\``,
    starterCode: `set_a = set(input().split())
set_b = set(input().split())

# หาสมาชิกที่ซ้ำกันระหว่าง set_a และ set_b
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'มีวิชาตรงกัน 2 วิชา',
        stdin: 'MATH101 ENG101 PY101 STAT101\nPY101 BIO101 MATH101\n',
        expectedStdout: 'MATH101 PY101',
      },
      {
        id: 'tc2',
        label: 'ไม่มีวิชาตรงกันเลย',
        stdin: 'ART101 MUS101\nCHEM101 PHYS101\n',
        expectedStdout: 'None',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน',
        hidden: true,
        stdin: 'A B C D\nD B E\n',
        expectedStdout: 'B D',
      },
    ],
    hints: [
      'ใน Python หาสมาชิกที่ซ้ำกัน (Intersection) ของ set ใช้เครื่องหมาย & เช่น common = set_a & set_b',
      'เรียงลำดับผลลัพธ์ด้วย sorted(common) ซึ่งจะได้เป็น list',
      'ถ้า len(common) == 0 พิมพ์ "None" นอกนั้นพิมพ์ " ".join(sorted(common))',
    ],
    solutionCode: `set_a = set(input().split())
set_b = set(input().split())
common = sorted(set_a & set_b)
if not common:
    print("None")
else:
    print(" ".join(common))`,
  },
];
