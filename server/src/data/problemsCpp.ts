import type { Problem } from '../types.js';

export const problemsCpp: Problem[] = [
  {
    id: 'cpp-01-greeting-age',
    orderIndex: 101,
    language: 'cpp',
    category: 'C++ 1. Basics & I/O',
    title: 'C++: ทักทายและคำนวณอายุ (cin / cout)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ พื้นฐาน (cin / cout)',
    description: `เขียนโปรแกรมภาษา **C++** รับข้อมูล 2 ค่า:
1. ชื่อ (\`string\` ไม่มีเว้นวรรค)
2. ปีเกิด พ.ศ. (\`int\`)

คำนวณอายุโดยกำหนดปีปัจจุบันคือ **2569** แล้วพิมพ์ข้อความรูปแบบ:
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
    starterCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int birth_year;
    cin >> name >> birth_year;

    // คำนวณอายุแล้วพิมพ์ด้วย cout
    return 0;
}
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
        label: 'เคสซ่อน',
        hidden: true,
        stdin: 'Mint\n2560\n',
        expectedStdout: 'Hello Mint, you are 9 years old.',
      },
    ],
    hints: [
      'สร้างตัวแปร int age = 2569 - birth_year;',
      'พิมพ์ข้อความเชื่อมกับตัวแปรด้วย cout << "Hello " << name << ", you are " << age << " years old." << endl;',
      'อย่าลืมใส่เครื่องหมายเซมิโคลอน ; ปิดท้ายทุกคำสั่งใน C++',
    ],
    solutionCode: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    int birth_year;
    cin >> name >> birth_year;
    int age = 2569 - birth_year;
    cout << "Hello " << name << ", you are " << age << " years old." << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-02-bmi-fixed',
    orderIndex: 102,
    language: 'cpp',
    category: 'C++ 1. Basics & I/O',
    title: 'C++: คำนวณ BMI ทศนิยม 2 ตำแหน่ง (iomanip)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ พื้นฐาน (double & setprecision)',
    description: `รับค่า **น้ำหนัก (kg)** และ **ส่วนสูง (m)** เป็นเลขทศนิยม (\`double\`)
คำนวณ \`BMI = weight / (height * height)\` แล้วพิมพ์รูปแบบ \`BMI = XX.XX\` แสดงทศนิยม **2 ตำแหน่ง**

> 💡 ใน C++ ใช้ \`#include <iomanip>\` และสั่ง \`cout << fixed << setprecision(2) << ...\` เพื่อล็อกทศนิยม 2 ตำแหน่ง`,
    starterCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double weight, height;
    cin >> weight >> height;

    // คำนวณ BMI และพิมพ์ทศนิยม 2 ตำแหน่ง
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'ตัวอย่างที่ 1', stdin: '60 1.65\n', expectedStdout: 'BMI = 22.04' },
      { id: 'tc2', label: 'ตัวอย่างที่ 2', stdin: '72.5 1.75\n', expectedStdout: 'BMI = 23.67' },
      { id: 'tc3', label: 'เคสซ่อน', hidden: true, stdin: '50 1.60\n', expectedStdout: 'BMI = 19.53' },
    ],
    hints: [
      'ใน C++ ไม่มีเครื่องหมาย ** สำหรับยกกำลัง ให้ใช้ height * height แทน',
      'คำนวณ double bmi = weight / (height * height);',
      'พิมพ์ด้วย cout << fixed << setprecision(2) << "BMI = " << bmi << endl;',
    ],
    solutionCode: `#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double weight, height;
    cin >> weight >> height;
    double bmi = weight / (height * height);
    cout << fixed << setprecision(2) << "BMI = " << bmi << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-03-grade-ifelse',
    orderIndex: 103,
    language: 'cpp',
    category: 'C++ 2. Conditions & Loops',
    title: 'C++: ตัดเกรด A–F (if / else if)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ พื้นฐาน (Condition)',
    description: `รับคะแนนสอบ (\`double\`) แล้วพิมพ์เกรดตามเกณฑ์:
- \`>= 80\` → \`A\`
- \`70 - 79.99\` → \`B\`
- \`60 - 69.99\` → \`C\`
- \`50 - 59.99\` → \`D\`
- \`< 50\` → \`F\``,
    starterCode: `#include <iostream>
using namespace std;

int main() {
    double score;
    cin >> score;

    // เขียน if / else if / else เพื่อพิมพ์เกรด
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: '85 -> A', stdin: '85\n', expectedStdout: 'A' },
      { id: 'tc2', label: '70 -> B', stdin: '70\n', expectedStdout: 'B' },
      { id: 'tc3', label: '64.5 -> C', stdin: '64.5\n', expectedStdout: 'C' },
      { id: 'tc4', label: 'เคสซ่อน (49.5 -> F)', hidden: true, stdin: '49.5\n', expectedStdout: 'F' },
    ],
    hints: [
      'ใน C++ เงื่อนไขหลัง if ต้องใส่วงเล็บ () เสมอ เช่น if (score >= 80)',
      'ใช้ else if (ไม่เหมือน Python ที่ใช้ elif) ไล่จาก 80 ลงไปถึง 50',
      'ปิดท้ายด้วย else { cout << "F" << endl; }',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    double score;
    cin >> score;
    if (score >= 80) cout << "A" << endl;
    else if (score >= 70) cout << "B" << endl;
    else if (score >= 60) cout << "C" << endl;
    else if (score >= 50) cout << "D" << endl;
    else cout << "F" << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-04-loop-sum',
    orderIndex: 104,
    language: 'cpp',
    category: 'C++ 2. Conditions & Loops',
    title: 'C++: หาผลรวมจนกว่าจะป้อน -1 (while loop)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ พื้นฐาน (Sentinel Loop)',
    description: `รับจำนวนเต็มทีละตัวไปเรื่อยๆ **จนกว่าจะเจอ \`-1\`** จึงหยุด (ไม่นับ \`-1\`)
แล้วพิมพ์ 2 บรรทัด:
- \`Count: <จำนวนตัวเลข>\`
- \`Sum: <ผลรวม>\``,
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int x;
    int count = 0, sum = 0;

    // วนลูปรับค่า while (cin >> x) ถ้า x == -1 ให้ break
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: '3 ตัวเลข', stdin: '10 20 5 -1\n', expectedStdout: 'Count: 3\nSum: 35' },
      { id: 'tc2', label: 'หยุดทันที (-1)', stdin: '-1\n', expectedStdout: 'Count: 0\nSum: 0' },
      { id: 'tc3', label: 'เคสซ่อน', hidden: true, stdin: '4 6 10 0 -1\n', expectedStdout: 'Count: 4\nSum: 20' },
    ],
    hints: [
      'เขียน while (cin >> x) { if (x == -1) break; sum += x; count++; }',
      'ประกาศค่าเริ่มต้น count = 0 และ sum = 0 เสมอ (ใน C++ ถ้าไม่กำหนดค่าเริ่มต้นอาจได้ค่าขยะ!)',
      'หลังออกจากลูปพิมพ์ Count: และ Sum: คนละบรรทัด',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    int x;
    int count = 0, sum = 0;
    while (cin >> x) {
        if (x == -1) break;
        sum += x;
        count++;
    }
    cout << "Count: " << count << endl;
    cout << "Sum: " << sum << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-05-star-pyramid',
    orderIndex: 105,
    language: 'cpp',
    category: 'C++ 2. Conditions & Loops',
    title: 'C++: วาดสามเหลี่ยมดาว (Nested for loop)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ พื้นฐาน (Nested Loop)',
    description: `รับจำนวนเต็มบวก \`n\` แล้วพิมพ์รูปสามเหลี่ยมดาว \`*\` สูง \`n\` แถว (แถวที่ \`i\` มีดาว \`i\` ดวง)

**ตัวอย่าง (Input: 4)**
\`\`\`
*
**
***
****
\`\`\``,
    starterCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    // ใช้ for ซ้อน for เพื่อพิมพ์ดาวในแต่ละแถว
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'n = 4', stdin: '4\n', expectedStdout: '*\n**\n***\n****' },
      { id: 'tc2', label: 'n = 1', stdin: '1\n', expectedStdout: '*' },
      { id: 'tc3', label: 'เคสซ่อน (n = 5)', hidden: true, stdin: '5\n', expectedStdout: '*\n**\n***\n****\n*****' },
    ],
    hints: [
      'ลูปนอกคุมแถว: for (int i = 1; i <= n; i++)',
      'ลูปในพิมพ์ดาว i ดวง: for (int j = 0; j < i; j++) cout << "*";',
      'หลังจบลูปในแต่ละแถว อย่าลืมสั่ง cout << endl; เพื่อขึ้นบรรทัดใหม่',
    ],
    solutionCode: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) {
            cout << "*";
        }
        cout << endl;
    }
    return 0;
}`,
  },
  {
    id: 'cpp-06-array-stats',
    orderIndex: 106,
    language: 'cpp',
    category: 'C++ 3. Arrays, Vectors & Strings',
    title: 'C++: หา Max, Min และค่าเฉลี่ยจาก Vector',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ พื้นฐาน (Vector & Statistics)',
    description: `รับข้อมูล:
- บรรทัดที่ 1: จำนวนข้อมูล \`n\`
- บรรทัดที่ 2: คะแนน \`n\` ตัว (\`double\`) คั่นด้วยเว้นวรรค

พิมพ์ 3 บรรทัด (ทศนิยม **2 ตำแหน่ง**):
- \`Max: <ค่ามากสุด>\`
- \`Min: <ค่าน้อยสุด>\`
- \`Avg: <ค่าเฉลี่ย>\``,
    starterCode: `#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<double> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    // หา Max, Min และ Avg แล้วพิมพ์ทศนิยม 2 ตำแหน่ง
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      {
        id: 'tc1',
        label: '3 คะแนน',
        stdin: '3\n70 80 90\n',
        expectedStdout: 'Max: 90.00\nMin: 70.00\nAvg: 80.00',
      },
      {
        id: 'tc2',
        label: '5 คะแนน (มีทศนิยม)',
        stdin: '5\n65.5 82 91.5 74 88\n',
        expectedStdout: 'Max: 91.50\nMin: 65.50\nAvg: 80.20',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน (1 คะแนน)',
        hidden: true,
        stdin: '1\n100\n',
        expectedStdout: 'Max: 100.00\nMin: 100.00\nAvg: 100.00',
      },
    ],
    hints: [
      'กำหนดค่าเริ่มต้น double mx = a[0], mn = a[0], sum = 0;',
      'วนลูป for (double x : a) เทียบ if (x > mx) mx = x; และ if (x < mn) mn = x; พร้อม sum += x;',
      'ใช้ cout << fixed << setprecision(2) ก่อนพิมพ์ทั้ง 3 บรรทัด',
    ],
    solutionCode: `#include <iostream>
#include <vector>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<double> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    double mx = a[0], mn = a[0], sum = 0;
    for (double x : a) {
        if (x > mx) mx = x;
        if (x < mn) mn = x;
        sum += x;
    }
    cout << fixed << setprecision(2);
    cout << "Max: " << mx << endl;
    cout << "Min: " << mn << endl;
    cout << "Avg: " << sum / n << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-07-string-reverse',
    orderIndex: 107,
    language: 'cpp',
    category: 'C++ 3. Arrays, Vectors & Strings',
    title: 'C++: นับสระและกลับหลังข้อความ (string)',
    difficulty: 'easy',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ String (getline & reverse)',
    description: `รับข้อความภาษาอังกฤษ 1 บรรทัด (อาจมีเว้นวรรคได้ ให้ใช้ \`getline(cin, text)\`)
ให้พิมพ์ผลลัพธ์ 2 บรรทัด:
1. จำนวนสระภาษาอังกฤษ (\`a, e, i, o, u\` ทั้งตัวเล็กและตัวใหญ่)
2. ข้อความที่กลับจากหลังไปหน้า

**ตัวอย่าง**
- Input: \`Hello World\`
- Output:
\`\`\`
3
dlroW olleH
\`\`\``,
    starterCode: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string text;
    getline(cin, text);

    // นับสระและกลับข้อความด้วย reverse(text.begin(), text.end())
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'Hello World', stdin: 'Hello World\n', expectedStdout: '3\ndlroW olleH' },
      { id: 'tc2', label: 'Cpp17', stdin: 'Cpp17\n', expectedStdout: '0\n71ppC' },
      { id: 'tc3', label: 'เคสซ่อน (AEIOU)', hidden: true, stdin: 'AEIOU\n', expectedStdout: '5\nUOIEA' },
    ],
    hints: [
      'วนลูปทีละตัวอักษรด้วย for (char c : text) แล้วแปลงเป็นตัวเล็กด้วย tolower(c)',
      'เช็กว่า if (c == \'a\' || c == \'e\' || c == \'i\' || c == \'o\' || c == \'u\') count++;',
      'ใช้ reverse(text.begin(), text.end()); จากไลบรารี <algorithm> เพื่อกลับข้อความ',
    ],
    solutionCode: `#include <iostream>
#include <string>
#include <algorithm>
#include <cctype>
using namespace std;

int main() {
    string text;
    getline(cin, text);
    int count = 0;
    for (char c : text) {
        char lc = tolower(static_cast<unsigned char>(c));
        if (lc == 'a' || lc == 'e' || lc == 'i' || lc == 'o' || lc == 'u') {
            count++;
        }
    }
    reverse(text.begin(), text.end());
    cout << count << endl;
    cout << text << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-08-func-prime',
    orderIndex: 108,
    language: 'cpp',
    category: 'C++ 4. Functions & STL',
    title: 'C++: เขียนฟังก์ชันเช็กจำนวนเฉพาะ (isPrime)',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ Function พื้นฐาน',
    description: `รับจำนวนเต็ม \`n\` จาก \`cin\` แล้วเขียนฟังก์ชัน \`bool isPrime(int n)\` เพื่อตรวจสอบว่า \`n\` เป็นจำนวนเฉพาะหรือไม่
- ถ้าเป็นจำนวนเฉพาะ พิมพ์ \`Prime\`
- ถ้าไม่ใช่ (รวมถึงเลข ≤ 1) พิมพ์ \`Not Prime\``,
    starterCode: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    // เขียนโค้ดเช็กจำนวนเฉพาะแล้ว return true หรือ false
    return false;
}

int main() {
    int n;
    cin >> n;
    if (isPrime(n)) cout << "Prime" << endl;
    else cout << "Not Prime" << endl;
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: '7 -> Prime', stdin: '7\n', expectedStdout: 'Prime' },
      { id: 'tc2', label: '12 -> Not Prime', stdin: '12\n', expectedStdout: 'Not Prime' },
      { id: 'tc3', label: '1 -> Not Prime', stdin: '1\n', expectedStdout: 'Not Prime' },
      { id: 'tc4', label: 'เคสซ่อน (97 -> Prime)', hidden: true, stdin: '97\n', expectedStdout: 'Prime' },
    ],
    hints: [
      'ถ้า n < 2 ให้ return false; ทันที',
      'วนลูป for (int i = 2; i * i <= n; i++) ถ้า n % i == 0 ให้ return false;',
      'ถ้าวนลูปจนจบโดยไม่เจอตัวหารลงตัว ให้ return true;',
    ],
    solutionCode: `#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

int main() {
    int n;
    cin >> n;
    if (isPrime(n)) cout << "Prime" << endl;
    else cout << "Not Prime" << endl;
    return 0;
}`,
  },
  {
    id: 'cpp-09-sort-vector',
    orderIndex: 109,
    language: 'cpp',
    category: 'C++ 4. Functions & STL',
    title: 'C++: กรองเลขคู่และเรียงลำดับด้วย sort()',
    difficulty: 'medium',
    mode: 'io',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ STL (vector + sort)',
    description: `รับข้อมูล:
- บรรทัดที่ 1: จำนวนเต็ม \`n\`
- บรรทัดที่ 2: จำนวนเต็ม \`n\` ตัว

ให้คัดเอาเฉพาะ **เลขคู่** (\`x % 2 == 0\`) เก็บลง \`vector\` แล้วเรียงจาก **น้อยไปมาก** ด้วย \`sort()\`
พิมพ์เลขคู่ที่เรียงแล้วคั่นด้วยช่องว่างในบรรทัดเดียว (ถ้าไม่มีเลขคู่เลย พิมพ์ \`None\`)

**ตัวอย่าง**
- Input:
\`\`\`
6
9 4 1 8 2 5
\`\`\`
- Output: \`2 4 8\``,
    starterCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> evens;

    // รับค่า n ตัว ถ้าเป็นเลขคู่ให้ push_back ใส่ evens แล้ว sort
    return 0;
}
`,
    sampleFiles: {},
    testCases: [
      { id: 'tc1', label: 'มีเลขคู่ 3 ตัว', stdin: '6\n9 4 1 8 2 5\n', expectedStdout: '2 4 8' },
      { id: 'tc2', label: 'ไม่มีเลขคู่เลย', stdin: '3\n1 3 5\n', expectedStdout: 'None' },
      { id: 'tc3', label: 'เคสซ่อน (มีเลข 0 และติดลบ)', hidden: true, stdin: '5\n0 -4 7 10 -2\n', expectedStdout: '-4 -2 0 10' },
    ],
    hints: [
      'รับค่า int x; ถ้า x % 2 == 0 ให้ evens.push_back(x);',
      'ถ้า evens.empty() พิมพ์ "None" นอกนั้นสั่ง sort(evens.begin(), evens.end());',
      'พิมพ์คั่นด้วยช่องว่างโดยไม่ให้มีช่องว่างเกินด้านหน้า: for (size_t i = 0; i < evens.size(); i++) { if (i > 0) cout << " "; cout << evens[i]; }',
    ],
    solutionCode: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> evens;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x % 2 == 0) evens.push_back(x);
    }
    if (evens.empty()) {
        cout << "None" << endl;
    } else {
        sort(evens.begin(), evens.end());
        for (size_t i = 0; i < evens.size(); i++) {
            if (i > 0) cout << " ";
            cout << evens[i];
        }
        cout << endl;
    }
    return 0;
}`,
  },
  {
    id: 'cpp-10-file-io',
    orderIndex: 110,
    language: 'cpp',
    category: 'C++ 5. File I/O (fstream)',
    title: 'C++: อ่านไฟล์ scores.txt หาค่าเฉลี่ย (ifstream)',
    difficulty: 'medium',
    mode: 'file',
    packages: [],
    points: 10,
    sourceNote: 'แนวโจทย์ C++ File Handling (<fstream>)',
    description: `ในระบบมีไฟล์ชื่อ \`scores.txt\` เก็บคะแนนของนิสิตบรรทัดละ 1 ตัวเลข

ให้เขียนโปรแกรมภาษา **C++** เปิดอ่านไฟล์ \`scores.txt\` ด้วย \`ifstream\` แล้วพิมพ์ผลลัพธ์ 2 บรรทัด:
- \`Count: <จำนวนคะแนน>\`
- \`Average: <ค่าเฉลี่ยทศนิยม 2 ตำแหน่ง>\``,
    starterCode: `#include <iostream>
#include <fstream>
#include <iomanip>
using namespace std;

int main() {
    ifstream fin("scores.txt");
    double x, sum = 0;
    int count = 0;

    // อ่านคะแนนทีละตัวด้วย while (fin >> x) แล้วคำนวณค่าเฉลี่ย
    return 0;
}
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
        label: 'ไฟล์ที่มีทศนิยม',
        files: { 'scores.txt': '55.5\n74.5\n90\n' },
        expectedStdout: 'Count: 3\nAverage: 73.33',
      },
      {
        id: 'tc3',
        label: 'เคสซ่อน',
        hidden: true,
        files: { 'scores.txt': '100\n90\n80\n70\n60\n50\n' },
        expectedStdout: 'Count: 6\nAverage: 75.00',
      },
    ],
    hints: [
      'สร้าง ifstream fin("scores.txt"); แล้ววนลูป while (fin >> x) { sum += x; count++; }',
      'อย่าลืมสั่ง fin.close(); หลังอ่านเสร็จ (หรือให้ destructor ปิดเองตอนจบ main)',
      'พิมพ์ Count และ Average (ใช้ fixed << setprecision(2) สำหรับค่าเฉลี่ย)',
    ],
    solutionCode: `#include <iostream>
#include <fstream>
#include <iomanip>
using namespace std;

int main() {
    ifstream fin("scores.txt");
    double x, sum = 0;
    int count = 0;
    while (fin >> x) {
        sum += x;
        count++;
    }
    cout << "Count: " << count << endl;
    cout << fixed << setprecision(2) << "Average: " << (count > 0 ? sum / count : 0.0) << endl;
    return 0;
}`,
  },
];
