import type { Problem } from '../types.js';

export const problemsRaiCmu: Problem[] = [
  {
    id: 'rai-01-var-operator',
    orderIndex: 201,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 1. Variable, Operator & Selection',
    title: 'Bitwise Sensor Flags & Type Casting',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Variable and Operator (Casting & Bitwise)',
    description: `หุ่นยนต์ส่งสถานะเซนเซอร์ 4 ตัวมารวมในจำนวนเต็มตัวเดียว \`mask\` (ค่า 0–15) โดยแต่ละบิตแทนสถานะ:
- Bit 0 (\`mask & 1\`): Front Lidar
- Bit 1 (\`mask & 2\`): Left IR
- Bit 2 (\`mask & 4\`): Right IR
- Bit 3 (\`mask & 8\`): Bumper

และรับจำนวนเต็มอีก 2 ตัวคือ \`dist_mm\` (ระยะทางหน่วยมิลลิเมตร) และ \`time_ms\` (เวลาหน่วยมิลลิวินาที)

ให้พิมพ์ผลลัพธ์ 2 บรรทัด:
1. บรรทัดที่ 1: จำนวนเซนเซอร์ที่ทำงานอยู่ (จำนวนบิตที่เป็น 1 ใน 4 บิตล่าง) รูปแบบ \`Active: <จำนวน>\`
2. บรรทัดที่ 2: ความเร็วเฉลี่ยในหน่วย **m/s** (\`dist_mm / time_ms\` โดยใช้ **Type Casting** ไม่ให้โดนหารตัดเศษแบบจำนวนเต็ม!) ทศนิยม **2 ตำแหน่ง** รูปแบบ \`Speed: XX.XX m/s\`

**ตัวอย่าง**
- Input: \`11 1500 2000\` (11 ในฐานสองคือ \`1011\` มี 1 อยู่ 3 บิต, 1500 mm / 2000 ms = 0.75 m/s)
- Output:
\`\`\`
Active: 3
Speed: 0.75 m/s
\`\`\``,
    starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int mask, dist_mm, time_ms;
    cin >> mask >> dist_mm >> time_ms;

    // 1. นับบิตที่เป็น 1 ใน 4 บิตล่างด้วย bitwise (& และ >>)
    // 2. คำนวณความเร็วด้วย static_cast<double>(dist_mm) / time_ms
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'mask=11 (1011), 1500/2000',
        stdin: '11 1500 2000\n',
        expectedStdout: 'Active: 3\nSpeed: 0.75 m/s',
      },
      {
        id: 'tc2',
        label: 'mask=0 (0000), 500/400',
        stdin: '0 500 400\n',
        expectedStdout: 'Active: 0\nSpeed: 1.25 m/s',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (mask=15, 300/900)',
        hidden: true,
        stdin: '15 300 900\n',
        expectedStdout: 'Active: 4\nSpeed: 0.33 m/s',
      },
    ],
    hints: [
      'ตรวจสอบแต่ละบิตด้วยลูป 4 รอบ: for (int b = 0; b < 4; b++) if ((mask >> b) & 1) active++;',
      '1000 mm / 1000 ms = 1 m/s ดังนั้น dist_mm / time_ms มีหน่วยเป็น m/s อยู่แล้ว แต่ต้อง cast เป็น double ก่อนหาร!',
      'double speed = static_cast<double>(dist_mm) / time_ms; แล้วพิมพ์ด้วย fixed << setprecision(2)',
    ],
    solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int mask, dist_mm, time_ms;
    cin >> mask >> dist_mm >> time_ms;
    int active = 0;
    for (int b = 0; b < 4; b++) {
        if ((mask >> b) & 1) active++;
    }
    double speed = static_cast<double>(dist_mm) / time_ms;
    cout << "Active: " << active << endl;
    cout << fixed << setprecision(2) << "Speed: " << speed << " m/s" << endl;
    return 0;
}`,
  },
  {
    id: 'rai-02-selection-switch',
    orderIndex: 202,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 1. Variable, Operator & Selection',
    title: 'Robot Mode Controller (switch-case + Guard)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Selection Structure (switch-case)',
    description: `รับคำสั่งควบคุมหุ่นยนต์ 2 ค่า:
1. รหัสคำสั่ง \`cmd\` (ตัวอักษร 1 ตัว: \`F\`, \`B\`, \`L\`, \`R\`, \`S\`)
2. ระยะสิ่งกีดขวางด้านหน้า \`front_cm\` (จำนวนเต็ม)

กฎการทำงาน (ให้ใช้ \`switch-case\` ร่วมกับเงื่อนไขตรวจสอบ):
- ถ้า \`cmd == 'F'\`: หาก \`front_cm < 20\` พิมพ์ \`EMERGENCY STOP\` มิฉะนั้นพิมพ์ \`MOVE FORWARD\`
- \`cmd == 'B'\` → \`MOVE BACKWARD\`
- \`cmd == 'L'\` → \`TURN LEFT\`
- \`cmd == 'R'\` → \`TURN RIGHT\`
- \`cmd == 'S'\` → \`STOP\`
- ตัวอักษรอื่นนอกเหนือจากนี้ → \`INVALID CMD\``,
    starterCode: `#include <iostream>
using namespace std;

int main() {
    char cmd;
    int front_cm;
    cin >> cmd >> front_cm;

    // ใช้ switch (cmd) ควบคุมโหมดหุ่นยนต์ (อย่าลืม break;)
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'เดินหน้าปกติ (F 45)', stdin: 'F 45\n', expectedStdout: 'MOVE FORWARD' },
      { id: 'tc2', label: 'เดินหน้าชนสิ่งกีดขวาง (F 15)', stdin: 'F 15\n', expectedStdout: 'EMERGENCY STOP' },
      { id: 'tc3', label: 'เลี้ยวซ้าย (L 10)', stdin: 'L 10\n', expectedStdout: 'TURN LEFT' },
      { id: 'tc4', label: 'เคสซ่อน (คำสั่งผิด X 50)', hidden: true, stdin: 'X 50\n', expectedStdout: 'INVALID CMD' },
    ],
    hints: [
      'โครงสร้าง switch (cmd) { case \'F\': ... break; case \'B\': ... break; default: ... }',
      'ภายใน case \'F\': เช็ก if (front_cm < 20) cout << "EMERGENCY STOP"; else cout << "MOVE FORWARD";',
      'อย่าลืมใส่ break; ท้ายทุก case มิฉะนั้นจะไหลลงไปทำ case ถัดไป (Fall-through)',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    char cmd;
    int front_cm;
    cin >> cmd >> front_cm;

    switch (cmd) {
        case 'F':
            if (front_cm < 20) cout << "EMERGENCY STOP" << endl;
            else cout << "MOVE FORWARD" << endl;
            break;
        case 'B':
            cout << "MOVE BACKWARD" << endl;
            break;
        case 'L':
            cout << "TURN LEFT" << endl;
            break;
        case 'R':
            cout << "TURN RIGHT" << endl;
            break;
        case 'S':
            cout << "STOP" << endl;
            break;
        default:
            cout << "INVALID CMD" << endl;
    }
    return 0;
}`,
  },
  {
    id: 'rai-03-repetition-series',
    orderIndex: 203,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 2. Repetition, Array & Errors',
    title: 'จำลองแบตเตอรี่หุ่นยนต์และอนุกรมลู่เข้า',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Repetition Structure (while / do-while)',
    description: `หุ่นยนต์เริ่มต้นมีพลังงานแบตเตอรี่ \`B\` หน่วย (\`double\`) และแต่ละรอบการทำงานจะใช้พลังงาน **ลดลง 15% ของพลังงานที่เหลืออยู่** (เหลือ \`B * 0.85\`) จากนั้นหักค่าคงที่ \`drain\` หน่วย (\`double\`)

จงจำลองการทำงานวนซ้ำไปเรื่อยๆ **ตราบใดที่แบตเตอรี่ยังมากกว่า \`threshold\`** เพื่อหาว่าหุ่นยนต์ทำงานได้กี่รอบก่อนต้องกลับแท่นชาร์จ (หากแบตเตอรี่เริ่มต้น ≤ \`threshold\` อยู่แล้ว ถือว่าทำได้ \`0\` รอบ)

รับค่า 3 ตัวในบรรทัดเดียว: \`B drain threshold\`
พิมพ์ 2 บรรทัด:
- \`Cycles: <จำนวนรอบที่ทำได้>\`
- \`Remaining: <แบตเตอรี่คงเหลือหลังหยุด ทศนิยม 2 ตำแหน่ง (ถ้าติดลบให้ปัดเป็น 0.00)>\`

**ตัวอย่าง**
- Input: \`100 5 50\`
  - รอบ 1: 100 × 0.85 - 5 = 80.00 (> 50)
  - รอบ 2: 80 × 0.85 - 5 = 63.00 (> 50)
  - รอบ 3: 63 × 0.85 - 5 = 48.55 (≤ 50 หยุด!)
- Output:
\`\`\`
Cycles: 3
Remaining: 48.55
\`\`\``,
    starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double B, drain, threshold;
    cin >> B >> drain >> threshold;

    // วนลูป while (B > threshold) เพื่อจำลองแบตเตอรี่
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: '100 5 50',
        stdin: '100 5 50\n',
        expectedStdout: 'Cycles: 3\nRemaining: 48.55',
      },
      {
        id: 'tc2',
        label: 'แบตต่ำกว่าเกณฑ์ตั้งแต่แรก',
        stdin: '20 5 25\n',
        expectedStdout: 'Cycles: 0\nRemaining: 20.00',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (แบตลดจนติดลบ -> 0.00)',
        hidden: true,
        stdin: '30 40 10\n',
        expectedStdout: 'Cycles: 1\nRemaining: 0.00',
      },
    ],
    hints: [
      'ตั้ง int cycles = 0; แล้วใช้ while (B > threshold) { B = B * 0.85 - drain; cycles++; }',
      'หลังออกจากลูป เช็ก if (B < 0) B = 0.0;',
      'พิมพ์ Cycles และ Remaining ด้วย fixed << setprecision(2)',
    ],
    solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double B, drain, threshold;
    cin >> B >> drain >> threshold;
    int cycles = 0;
    while (B > threshold) {
        B = B * 0.85 - drain;
        cycles++;
    }
    if (B < 0) B = 0.0;
    cout << "Cycles: " << cycles << endl;
    cout << fixed << setprecision(2) << "Remaining: " << B << endl;
    return 0;
}`,
  },
  {
    id: 'rai-04-array-2d-matrix',
    orderIndex: 204,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 2. Repetition, Array & Errors',
    title: 'Occupancy Grid Map 2D (Array 2 มิติ)',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — 2D Array & Grid Analysis',
    description: `หุ่นยนต์สแกนแผนที่ห้องเป็นตาราง 2 มิติขนาด \`R x C\` (โดย \`1 <= R, C <= 50\`) แต่ละช่องเป็น \`0\` (ทางว่าง) หรือ \`1\` (สิ่งกีดขวาง)

รับข้อมูล:
- บรรทัดที่ 1: จำนวนแถว \`R\` และจำนวนคอลัมน์ \`C\`
- อีก \`R\` บรรทัดถัดมา: ค่าในตารางแถวละ \`C\` ตัว (\`0\` หรือ \`1\`)

ให้พิมพ์ผลลัพธ์ 2 บรรทัด:
1. \`Total Obstacles: <จำนวนช่องที่เป็น 1 ทั้งหมด>\`
2. \`Densest Row: <หมายเลขแถวที่เริ่มนับจาก 0 ที่มี 1 มากที่สุด> (<จำนวน 1 ในแถวนั้น>)\` *(หากมีหลายแถวเท่ากัน ให้เลือกแถวที่หมายเลขน้อยกว่า)*

**ตัวอย่าง**
- Input:
\`\`\`
3 4
1 0 0 1
1 1 1 0
0 1 0 0
\`\`\`
- Output:
\`\`\`
Total Obstacles: 6
Densest Row: 1 (3)
\`\`\``,
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int R, C;
    cin >> R >> C;
    int grid[50][50];

    // รับข้อมูลลง grid[r][c] แล้วนับสิ่งกีดขวางรวม + หาแถวที่หนาแน่นสุด
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'แผนที่ 3x4',
        stdin: '3 4\n1 0 0 1\n1 1 1 0\n0 1 0 0\n',
        expectedStdout: 'Total Obstacles: 6\nDensest Row: 1 (3)',
      },
      {
        id: 'tc2',
        label: 'มีสองแถวเท่ากัน (เลือกแถวเลขน้อย)',
        stdin: '3 3\n1 1 0\n0 0 0\n1 1 0\n',
        expectedStdout: 'Total Obstacles: 4\nDensest Row: 0 (2)',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (ห้องโล่ง 0 ทั้งหมด)',
        hidden: true,
        stdin: '2 3\n0 0 0\n0 0 0\n',
        expectedStdout: 'Total Obstacles: 0\nDensest Row: 0 (0)',
      },
    ],
    hints: [
      'กำหนด bestRow = 0 และ bestCount = -1 ไว้ก่อนเริ่มลูปแถว r = 0 .. R-1',
      'ในแต่ละแถว นับ rowCount ของช่องที่เป็น 1 แล้วบวกเข้า total += rowCount',
      'ใช้เงื่อนไข if (rowCount > bestCount) (ใช้ > ไม่ใช่ >= เพื่อให้กรณีเท่ากันเลือกแถวเลขน้อยกว่า)',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    int R, C;
    cin >> R >> C;
    int grid[50][50];
    int total = 0;
    int bestRow = 0;
    int bestCount = -1;

    for (int r = 0; r < R; r++) {
        int rowCount = 0;
        for (int c = 0; c < C; c++) {
            cin >> grid[r][c];
            if (grid[r][c] == 1) rowCount++;
        }
        total += rowCount;
        if (rowCount > bestCount) {
            bestCount = rowCount;
            bestRow = r;
        }
    }
    cout << "Total Obstacles: " << total << endl;
    cout << "Densest Row: " << bestRow << " (" << bestCount << ")" << endl;
    return 0;
}`,
  },
  {
    id: 'rai-05-errors-debug',
    orderIndex: 205,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 2. Repetition, Array & Errors',
    title: 'Debug Lab: แก้บั๊ก 4 จุด (Syntax + Logic + Off-by-one)',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Errors & Debugging (4-Dec Lecture)',
    description: `โค้ดตั้งต้นด้านขวามีเจตนาจะรับจำนวนเต็ม \`n\` และคะแนน \`n\` ตัว แล้วคำนวณ:
1. **ค่าเฉลี่ย** ของคะแนนทั้งหมด (ทศนิยม 2 ตำแหน่ง)
2. **จำนวนคนที่ได้คะแนน ≥ ค่าเฉลี่ย**

แต่โค้ดนี้มีบั๊กซ่อนอยู่ **4 จุด** (ทั้ง Syntax Error, Uninitialized Variable, Off-by-one Loop, และ Integer Division)!
ให้คุณ **หาและแก้บั๊กทั้งหมด** จนรันผ่านทุก Test Case

**รูปแบบ Output:**
\`\`\`
Avg: XX.XX
AboveOrEqual: <จำนวนคน>
\`\`\``,
    starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    int scores[100];
    int sum; // <-- บั๊กจุดที่ 1?

    for (int i = 0; i <= n; i++) { // <-- บั๊กจุดที่ 2?
        cin >> scores[i];
        sum += scores[i] // <-- บั๊กจุดที่ 3?
    }

    double avg = sum / n; // <-- บั๊กจุดที่ 4?
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        if (scores[i] >= avg) cnt++;
    }

    cout << fixed << setprecision(2) << "Avg: " << avg << endl;
    cout << "AboveOrEqual: " << cnt << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'ตัวอย่างที่ 1 (4 คะแนน)',
        stdin: '4\n70 80 85 90\n',
        expectedStdout: 'Avg: 81.25\nAboveOrEqual: 2',
      },
      {
        id: 'tc2',
        label: 'ตัวอย่างที่ 2 (3 คะแนน หารไม่ลงตัว)',
        stdin: '3\n10 10 11\n',
        expectedStdout: 'Avg: 10.33\nAboveOrEqual: 1',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (เท่ากันทุกคน)',
        hidden: true,
        stdin: '5\n50 50 50 50 50\n',
        expectedStdout: 'Avg: 50.00\nAboveOrEqual: 5',
      },
    ],
    hints: [
      'บั๊ก 1 & 3: int sum = 0; (ต้องกำหนดค่าเริ่มต้น 0) และเติม ; หลัง sum += scores[i];',
      'บั๊ก 2: ลูป i <= n วิ่งเกินขนาด (Off-by-one) ต้องแก้เป็น i < n',
      'บั๊ก 4: sum / n เป็น int หาร int จะโดนตัดทศนิยมทิ้ง ต้องแก้เป็น static_cast<double>(sum) / n',
    ],
    solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    int scores[100];
    int sum = 0;

    for (int i = 0; i < n; i++) {
        cin >> scores[i];
        sum += scores[i];
    }

    double avg = static_cast<double>(sum) / n;
    int cnt = 0;
    for (int i = 0; i < n; i++) {
        if (scores[i] >= avg) cnt++;
    }

    cout << fixed << setprecision(2) << "Avg: " << avg << endl;
    cout << "AboveOrEqual: " << cnt << endl;
    return 0;
}`,
  },
  {
    id: 'rai-06-func2-ref',
    orderIndex: 206,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 3. Function II (Ref & Overload)',
    title: 'Pass-by-Reference (&): คืนค่าสถิติหลายตัวจากฟังก์ชันเดียว',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Function II (Pass by Reference)',
    description: `ใน C++ ฟังก์ชันคืนค่าผ่าน \`return\` ได้เพียงค่าเดียว แต่เราสามารถคืนค่าหลายค่าพร้อมกันได้ด้วย **Pass-by-Reference (\`&\`)**

ให้เติมเนื้อหาในฟังก์ชัน:
\`void computeStats(const int arr[], int n, int &outMin, int &outMax, double &outAvg)\`
โดยคำนวณค่าน้อยสุด (\`outMin\`), ค่ามากสุด (\`outMax\`), และค่าเฉลี่ย (\`outAvg\`) ส่งกลับผ่านตัวแปร Reference เพื่อพิมพ์ใน \`main()\`

**Input:** บรรทัดที่ 1 คือ \`n\`, บรรทัดที่ 2 คือจำนวนเต็ม \`n\` ตัว
**Output:** \`Min=<min> Max=<max> Avg=<avg 2 ตำแหน่ง>\``,
    starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

void computeStats(const int arr[], int n, int &outMin, int &outMax, double &outAvg) {
    // คำนวณและกำหนดค่าให้ outMin, outMax, outAvg ผ่าน Reference
}

int main() {
    int n;
    cin >> n;
    int arr[1000];
    for (int i = 0; i < n; i++) cin >> arr[i];

    int mn = 0, mx = 0;
    double avg = 0.0;
    computeStats(arr, n, mn, mx, avg);

    cout << "Min=" << mn << " Max=" << mx
         << fixed << setprecision(2) << " Avg=" << avg << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: '5 ตัวเลข',
        stdin: '5\n12 45 7 30 21\n',
        expectedStdout: 'Min=7 Max=45 Avg=23.00',
      },
      {
        id: 'tc2',
        label: 'มีเลขติดลบ',
        stdin: '4\n-10 5 -20 12\n',
        expectedStdout: 'Min=-20 Max=12 Avg=-3.25',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (1 ตัวเลข)',
        hidden: true,
        stdin: '1\n99\n',
        expectedStdout: 'Min=99 Max=99 Avg=99.00',
      },
    ],
    hints: [
      'กำหนด outMin = arr[0]; outMax = arr[0]; long long sum = 0;',
      'วนลูป i = 0 ถึง n-1 อัปเดต outMin, outMax และบวก sum += arr[i];',
      'กำหนด outAvg = static_cast<double>(sum) / n; (ค่าที่เปลี่ยนใน outMin, outMax, outAvg จะสะท้อนกลับไปยัง mn, mx, avg ใน main() ทันที!)',
    ],
    solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

void computeStats(const int arr[], int n, int &outMin, int &outMax, double &outAvg) {
    outMin = arr[0];
    outMax = arr[0];
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        if (arr[i] < outMin) outMin = arr[i];
        if (arr[i] > outMax) outMax = arr[i];
        sum += arr[i];
    }
    outAvg = static_cast<double>(sum) / n;
}

int main() {
    int n;
    cin >> n;
    int arr[1000];
    for (int i = 0; i < n; i++) cin >> arr[i];

    int mn = 0, mx = 0;
    double avg = 0.0;
    computeStats(arr, n, mn, mx, avg);

    cout << "Min=" << mn << " Max=" << mx
         << fixed << setprecision(2) << " Avg=" << avg << endl;
    return 0;
}`,
  },
  {
    id: 'rai-07-func2-overload',
    orderIndex: 207,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 3. Function II (Ref & Overload)',
    title: 'Function Overloading: คำนวณพื้นที่ 3 รูปทรง',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Function II (Function Overloading)',
    description: `เขียนฟังก์ชัน **Overload** ชื่อเดียวกันว่า \`calcArea\` จำนวน **3 เวอร์ชัน**:
1. \`double calcArea(double r)\` → พื้นที่วงกลม \`3.14159 * r * r\`
2. \`double calcArea(double w, double h)\` → พื้นที่สี่เหลี่ยมผืนผ้า \`w * h\`
3. \`double calcArea(double a, double b, double h)\` → พื้นที่สี่เหลี่ยมคางหมู \`0.5 * (a + b) * h\`

รับรหัสรูปทรง (\`C\`, \`R\`, หรือ \`T\`) ตามด้วยพารามิเตอร์ของรูปทรงนั้น แล้วเรียกฟังก์ชัน \`calcArea\` ที่ตรงกัน พิมพ์ผลลัพธ์ทศนิยม **2 ตำแหน่ง**`,
    starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

// เขียนฟังก์ชัน calcArea ทั้ง 3 Overload ที่นี่
double calcArea(double r) {
    return 0;
}

double calcArea(double w, double h) {
    return 0;
}

double calcArea(double a, double b, double h) {
    return 0;
}

int main() {
    char shape;
    cin >> shape;
    cout << fixed << setprecision(2);
    if (shape == 'C') {
        double r; cin >> r;
        cout << calcArea(r) << endl;
    } else if (shape == 'R') {
        double w, h; cin >> w >> h;
        cout << calcArea(w, h) << endl;
    } else if (shape == 'T') {
        double a, b, h; cin >> a >> b >> h;
        cout << calcArea(a, b, h) << endl;
    }
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'วงกลม (C 5)', stdin: 'C 5\n', expectedStdout: '78.54' },
      { id: 'tc2', label: 'สี่เหลี่ยมผืนผ้า (R 4.5 8)', stdin: 'R 4.5 8\n', expectedStdout: '36.00' },
      { id: 'tc3', label: 'คางหมู (T 3 7 4)', stdin: 'T 3 7 4\n', expectedStdout: '20.00' },
      { id: 'tc4', label: 'เคสซ่อน (C 10)', hidden: true, stdin: 'C 10\n', expectedStdout: '314.16' },
    ],
    hints: [
      'วงกลม: return 3.14159 * r * r;',
      'สี่เหลี่ยมผืนผ้า: return w * h;',
      'สี่เหลี่ยมคางหมู: return 0.5 * (a + b) * h; (คอมไพเลอร์ C++ จะเลือกเวอร์ชันที่จำนวนพารามิเตอร์ตรงกันให้อัตโนมัติ)',
    ],
    solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

double calcArea(double r) {
    return 3.14159 * r * r;
}

double calcArea(double w, double h) {
    return w * h;
}

double calcArea(double a, double b, double h) {
    return 0.5 * (a + b) * h;
}

int main() {
    char shape;
    cin >> shape;
    cout << fixed << setprecision(2);
    if (shape == 'C') {
        double r; cin >> r;
        cout << calcArea(r) << endl;
    } else if (shape == 'R') {
        double w, h; cin >> w >> h;
        cout << calcArea(w, h) << endl;
    } else if (shape == 'T') {
        double a, b, h; cin >> a >> b >> h;
        cout << calcArea(a, b, h) << endl;
    }
    return 0;
}`,
  },
  {
    id: 'rai-08-func3-recursion-gcd',
    orderIndex: 208,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 4. Function III (Recursion)',
    title: 'Recursion: หา ห.ร.ม. (GCD) และผลรวมเลขโดด',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Function III (Recursion)',
    description: `ฝึกเขียนฟังก์ชันเรียกตัวเอง (**Recursion**) 2 ฟังก์ชัน:
1. \`int gcdRec(int a, int b)\` — หา ห.ร.ม. ด้วย Euclidean Algorithm:
   - Base case: ถ้า \`b == 0\` คืนค่า \`a\`
   - Recursive step: คืนค่า \`gcdRec(b, a % b)\`
2. \`int digitSumRec(int n)\` — หาผลรวมเลขโดดทุกหลักของจำนวนเต็มไม่ติดลบ \`n\`:
   - Base case: ถ้า \`n < 10\` คืนค่า \`n\`
   - Recursive step: คืนค่า \`(n % 10) + digitSumRec(n / 10)\`

รับจำนวนเต็มบวก 3 ค่า: \`a b n\`
พิมพ์ 2 บรรทัด:
- \`GCD: <ผลลัพธ์ของ gcdRec(a, b)>\`
- \`DigitSum: <ผลลัพธ์ของ digitSumRec(n)>\``,
    starterCode: `#include <iostream>
using namespace std;

int gcdRec(int a, int b) {
    // เขียน Base case และ Recursive step
    return 0;
}

int digitSumRec(int n) {
    // เขียน Base case และ Recursive step
    return 0;
}

int main() {
    int a, b, n;
    cin >> a >> b >> n;
    cout << "GCD: " << gcdRec(a, b) << endl;
    cout << "DigitSum: " << digitSumRec(n) << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: '48 18 12345', stdin: '48 18 12345\n', expectedStdout: 'GCD: 6\nDigitSum: 15' },
      { id: 'tc2', label: '100 25 909', stdin: '100 25 909\n', expectedStdout: 'GCD: 25\nDigitSum: 18' },
      { id: 'tc3', label: 'เคสซ่อน (17 13 0)', hidden: true, stdin: '17 13 0\n', expectedStdout: 'GCD: 1\nDigitSum: 0' },
    ],
    hints: [
      'gcdRec: if (b == 0) return a; return gcdRec(b, a % b);',
      'digitSumRec: if (n < 10) return n; return (n % 10) + digitSumRec(n / 10);',
      'จำหลัก Recursion: ต้องมี Base Case ที่หยุดเรียกตัวเองได้เสมอ ไม่งั้นจะเกิด Stack Overflow',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int gcdRec(int a, int b) {
    if (b == 0) return a;
    return gcdRec(b, a % b);
}

int digitSumRec(int n) {
    if (n < 10) return n;
    return (n % 10) + digitSumRec(n / 10);
}

int main() {
    int a, b, n;
    cin >> a >> b >> n;
    cout << "GCD: " << gcdRec(a, b) << endl;
    cout << "DigitSum: " << digitSumRec(n) << endl;
    return 0;
}`,
  },
  {
    id: 'rai-09-func3-recursion-path',
    orderIndex: 209,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 4. Function III (Recursion)',
    title: 'Recursion: นับเส้นทางหุ่นยนต์เดินในตาราง M x N',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Function III (2D Recursion)',
    description: `หุ่นยนต์ยืนอยู่ที่มุมซ้ายบนของตารางขนาด \`M\` แถว × \`N\` คอลัมน์ (\`1 <= M, N <= 10\`) และต้องการเดินไปยังมุมขวาล่าง โดยแต่ละก้าวสามารถเดินได้เฉพาะ **ไปทางขวา 1 ช่อง** หรือ **ลงล่าง 1 ช่อง** เท่านั้น

จงเขียนฟังก์ชัน Recursive \`long long countPaths(int m, int n)\` เพื่อนับจำนวนเส้นทางที่เป็นไปได้ทั้งหมด

**แนวคิด Recursion:**
- Base case: ถ้า \`m == 1 || n == 1\` จะมีเส้นทางตรงเพียง \`1\` เส้นทาง
- Recursive step: \`countPaths(m - 1, n) + countPaths(m, n - 1)\`

**ตัวอย่าง**
- Input: \`3 3\` → Output: \`6\``,
    starterCode: `#include <iostream>
using namespace std;

long long countPaths(int m, int n) {
    // เขียน Base case และ Recursive step
    return 0;
}

int main() {
    int m, n;
    cin >> m >> n;
    cout << countPaths(m, n) << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: '3 x 3', stdin: '3 3\n', expectedStdout: '6' },
      { id: 'tc2', label: '1 x 5 (เส้นตรง)', stdin: '1 5\n', expectedStdout: '1' },
      { id: 'tc3', label: '4 x 5', stdin: '4 5\n', expectedStdout: '35' },
      { id: 'tc4', label: 'เคสซ่อน (8 x 8)', hidden: true, stdin: '8 8\n', expectedStdout: '3432' },
    ],
    hints: [
      'ถ้าตารางเหลือแค่ 1 แถว หรือ 1 คอลัมน์ หุ่นยนต์เดินตรงได้แค่แบบเดียวคือ return 1;',
      'กรณีอื่น หุ่นยนต์เลือกเดินลง (เหลือตาราง m-1 x n) หรือเดินขวา (เหลือตาราง m x n-1)',
      'return countPaths(m - 1, n) + countPaths(m, n - 1);',
    ],
    solutionCode: `#include <iostream>
using namespace std;

long long countPaths(int m, int n) {
    if (m == 1 || n == 1) return 1;
    return countPaths(m - 1, n) + countPaths(m, n - 1);
}

int main() {
    int m, n;
    cin >> m >> n;
    cout << countPaths(m, n) << endl;
    return 0;
}`,
  },
  {
    id: 'rai-10-pointer-swap-rev',
    orderIndex: 210,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 5. Pointer',
    title: 'Pointer: สลับค่า (swapPtr) และกลับด้าน Array ด้วย Pointer',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Pointer (5-Jan Lecture)',
    description: `ฝึกใช้งาน **Pointer (\`*\` และ \`&\`)** และ **Pointer Arithmetic** โดยเติม 2 ฟังก์ชันต่อไปนี้:
1. \`void swapPtr(int* a, int* b)\` — สลับค่าที่ตำแหน่ง \`a\` และ \`b\` ชี้อยู่
2. \`void reverseWithPtr(int* arr, int n)\` — กลับลำดับสมาชิกในอาร์เรย์โดยใช้ตัวชี้ \`int* left = arr;\` และ \`int* right = arr + n - 1;\` เลื่อนเข้าหากันแล้วเรียก \`swapPtr(left, right)\`

**Input:** บรรทัดที่ 1 คือ \`n\`, บรรทัดที่ 2 คือจำนวนเต็ม \`n\` ตัว
**Output:** สมาชิกที่กลับลำดับแล้ว คั่นด้วยเว้นวรรค`,
    starterCode: `#include <iostream>
using namespace std;

void swapPtr(int* a, int* b) {
    // สลับค่า *a กับ *b
}

void reverseWithPtr(int* arr, int n) {
    // ใช้ int* left = arr; และ int* right = arr + n - 1;
    // วน while (left < right) สลับค่าแล้วเลื่อน left++, right--
}

int main() {
    int n;
    cin >> n;
    int arr[1000];
    for (int i = 0; i < n; i++) cin >> arr[i];

    reverseWithPtr(arr, n);

    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << *(arr + i);
    }
    cout << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: '5 ตัวเลข', stdin: '5\n10 20 30 40 50\n', expectedStdout: '50 40 30 20 10' },
      { id: 'tc2', label: '4 ตัวเลข', stdin: '4\n1 9 2 8\n', expectedStdout: '8 2 9 1' },
      { id: 'tc3', label: 'เคสซ่อน (1 ตัวเลข)', hidden: true, stdin: '1\n42\n', expectedStdout: '42' },
    ],
    hints: [
      'ใน swapPtr: int temp = *a; *a = *b; *b = temp;',
      'ใน reverseWithPtr: int* left = arr; int* right = arr + n - 1;',
      'while (left < right) { swapPtr(left, right); left++; right--; }',
    ],
    solutionCode: `#include <iostream>
using namespace std;

void swapPtr(int* a, int* b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

void reverseWithPtr(int* arr, int n) {
    int* left = arr;
    int* right = arr + n - 1;
    while (left < right) {
        swapPtr(left, right);
        left++;
        right--;
    }
}

int main() {
    int n;
    cin >> n;
    int arr[1000];
    for (int i = 0; i < n; i++) cin >> arr[i];

    reverseWithPtr(arr, n);

    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << *(arr + i);
    }
    cout << endl;
    return 0;
}`,
  },
  {
    id: 'rai-11-pointer-sensor-filter',
    orderIndex: 211,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 5. Pointer',
    title: 'Pointer Return: คืนค่า Pointer ไปยังตำแหน่งเซนเซอร์สูงสุด',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Pointer & Functions (Returning Pointer)',
    description: `เขียนฟังก์ชัน \`int* findPeakPtr(int* arr, int n)\` ที่รับ Pointer ชี้ไปยังจุดเริ่มต้นของอาร์เรย์เซนเซอร์ขนาด \`n\` แล้ว **คืนค่าเป็น Pointer** ที่ชี้ไปยังสมาชิกที่มีค่ามากที่สุดตัวแรก

ใน \`main()\` จะนำ Pointer ที่ได้มาคำนวณ:
- ตำแหน่ง Index ด้วย Pointer Subtraction: \`peak - arr\`
- ค่าสูงสุดด้วย Dereference: \`*peak\`

**ตัวอย่าง**
- Input:
\`\`\`
5
12 88 45 88 30
\`\`\`
- Output:
\`\`\`
Index: 1
Value: 88
\`\`\``,
    starterCode: `#include <iostream>
using namespace std;

int* findPeakPtr(int* arr, int n) {
    // หาและ return pointer ที่ชี้ไปยังค่ามากที่สุดตัวแรก
    return arr;
}

int main() {
    int n;
    cin >> n;
    int data[1000];
    for (int i = 0; i < n; i++) cin >> data[i];

    int* peak = findPeakPtr(data, n);
    cout << "Index: " << (peak - data) << endl;
    cout << "Value: " << *peak << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'มีค่าซ้ำ (เลือกตัวแรก)', stdin: '5\n12 88 45 88 30\n', expectedStdout: 'Index: 1\nValue: 88' },
      { id: 'tc2', label: 'ค่าติดลบทั้งหมด', stdin: '4\n-50 -12 -30 -5\n', expectedStdout: 'Index: 3\nValue: -5' },
      { id: 'tc3', label: 'เคสซ่อน (ตัวแรกสูงสุด)', hidden: true, stdin: '3\n100 50 20\n', expectedStdout: 'Index: 0\nValue: 100' },
    ],
    hints: [
      'เริ่มจาก int* best = arr; แล้วใช้ pointer วิ่งไล่ตั้งแต่ int* p = arr + 1; p < arr + n; p++',
      'เปรียบเทียบค่าด้วย *p > *best (ต้องใช้ > ไม่ใช่ >= เพื่อเก็บตัวแรกที่เจอ)',
      'ถ้า *p > *best ให้ย้ายตัวชี้ best = p; แล้วจบฟังก์ชันด้วย return best;',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int* findPeakPtr(int* arr, int n) {
    int* best = arr;
    for (int* p = arr + 1; p < arr + n; p++) {
        if (*p > *best) {
            best = p;
        }
    }
    return best;
}

int main() {
    int n;
    cin >> n;
    int data[1000];
    for (int i = 0; i < n; i++) cin >> data[i];

    int* peak = findPeakPtr(data, n);
    cout << "Index: " << (peak - data) << endl;
    cout << "Value: " << *peak << endl;
    return 0;
}`,
  },
  {
    id: 'rai-12-dynamic-memory',
    orderIndex: 212,
    language: 'cpp',
    track: 'rai-cmu-cpp',
    category: 'RAI 6. Dynamic Memory Allocation',
    title: 'Dynamic 2D Matrix (new[] / delete[]): Transpose เมทริกซ์',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'CMU Robotics & AI — Dynamic Memory Allocation (8-Jan Lecture)',
    description: `จงใช้ **Dynamic Memory Allocation (\`new\` / \`delete[]\`)** จองเมทริกซ์ 2 มิติขนาด \`R x C\` บน Heap (\`int** mat = new int*[R]\`) เพื่อรับข้อมูลเมทริกซ์แล้วพิมพ์ **Transpose Matrix** ขนาด \`C x R\` (สลับแถวเป็นคอลัมน์) พร้อมทั้งคืนหน่วยความจำให้ครบถ้วนด้วย \`delete[]\` เพื่อป้องกัน Memory Leak!

**ตัวอย่าง**
- Input:
\`\`\`
2 3
1 2 3
4 5 6
\`\`\`
- Output:
\`\`\`
1 4
2 5
3 6
\`\`\``,
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int R, C;
    cin >> R >> C;

    // 1. จอง Dynamic 2D Array ด้วย new int*[R] และแต่ละแถว new int[C]
    // 2. รับข้อมูลเมทริกซ์ขนาด R x C
    // 3. พิมพ์ Transpose ขนาด C x R
    // 4. คืนหน่วยความจำทุกแถวด้วย delete[] mat[r] และ delete[] mat
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: 'เมทริกซ์ 2x3',
        stdin: '2 3\n1 2 3\n4 5 6\n',
        expectedStdout: '1 4\n2 5\n3 6',
      },
      {
        id: 'tc2',
        label: 'เมทริกซ์ 3x2',
        stdin: '3 2\n10 20\n30 40\n50 60\n',
        expectedStdout: '10 30 50\n20 40 60',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (1x4)',
        hidden: true,
        stdin: '1 4\n7 8 9 10\n',
        expectedStdout: '7\n8\n9\n10',
      },
    ],
    hints: [
      'จองหน่วยความจำ: int** mat = new int*[R]; for (int r = 0; r < R; r++) mat[r] = new int[C];',
      'พิมพ์ Transpose โดยวนคอลัมน์ c = 0..C-1 เป็นลูปนอก และแถว r = 0..R-1 เป็นลูปใน แล้วพิมพ์ mat[r][c]',
      'คืนหน่วยความจำย้อนลำดับการจอง: ลบแต่ละแถวก่อน for (int r = 0; r < R; r++) delete[] mat[r]; แล้วค่อย delete[] mat;',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    int R, C;
    cin >> R >> C;

    int** mat = new int*[R];
    for (int r = 0; r < R; r++) {
        mat[r] = new int[C];
        for (int c = 0; c < C; c++) {
            cin >> mat[r][c];
        }
    }

    for (int c = 0; c < C; c++) {
        for (int r = 0; r < R; r++) {
            if (r > 0) cout << " ";
            cout << mat[r][c];
        }
        cout << endl;
    }

    for (int r = 0; r < R; r++) {
        delete[] mat[r];
    }
    delete[] mat;
    return 0;
}`,
  },
];
