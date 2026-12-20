import type { FriendlyError } from './errorTranslator';

export function translateCppError(rawError: string): FriendlyError {
  const lineMatch = rawError.match(/main\.cpp:(\d+):/);
  const lineNumber = lineMatch ? Number(lineMatch[1]) : undefined;

  if (rawError.includes('TIMEOUT_EXCEEDED')) {
    return {
      title: 'โค้ดรันนานเกินไป (Time Limit Exceeded)',
      explanation:
        'โปรแกรมทำงานเกิน 3 วินาที โดยมากเกิดจากลูป while / for ที่ไม่มีจุดหยุด หรือเงื่อนไขลูปเป็นจริงตลอดเวลา',
      tip: 'เช็กเงื่อนไขใน while/for ว่ามี break หรือมีการเพิ่ม/ลดค่าตัวแปรนับรอบถูกต้องหรือไม่',
      lineNumber,
    };
  }

  if (rawError.includes('OUTPUT_LIMIT_EXCEEDED')) {
    return {
      title: 'พิมพ์ข้อความออกมามากเกินไป (Output Limit Exceeded)',
      explanation: 'โปรแกรมพิมพ์ข้อความเกินขีดจำกัด มักเกิดจาก cout อยู่ในลูปที่วนไม่รู้จบ',
      tip: 'เช็กเงื่อนไขการหยุดของลูปที่มีคำสั่ง cout อยู่ข้างใน',
      lineNumber,
    };
  }

  if (rawError.includes('SECURITY_BLOCKED')) {
    return {
      title: 'ใช้คำสั่งที่ระบบไม่อนุญาตเพื่อความปลอดภัย',
      explanation: rawError.replace('SECURITY_BLOCKED:', '').trim(),
      tip: 'สำหรับโจทย์ฝึกหัด ใช้ไลบรารีมาตรฐานทั่วไปเช่น <iostream>, <vector>, <string>, <algorithm>, <iomanip>, <fstream> ก็เพียงพอแล้ว',
      lineNumber,
    };
  }

  if (rawError.includes("expected ';'") || rawError.includes('expected `;`')) {
    return {
      title: 'ลืมเครื่องหมายเซมิโคลอน ; (Missing Semicolon)',
      explanation: 'ในภาษา C++ ทุกคำสั่งต้องปิดท้ายด้วยเครื่องหมาย ; (มักลืมที่บรรทัดนี้หรือบรรทัดก่อนหน้า)',
      tip: 'ลองดูท้ายบรรทัดที่แจ้งเตือนและบรรทัดก่อนหน้า 1 บรรทัด ว่าลืมใส่ ; หรือไม่',
      lineNumber,
    };
  }

  if (rawError.includes('was not declared in this scope')) {
    const varMatch = rawError.match(/'([^']+)' was not declared in this scope/);
    const name = varMatch ? varMatch[1] : '';
    let tip =
      'เช็กว่าประกาศชนิดตัวแปรไว้ก่อนใช้หรือยัง (เช่น int x;), สะกดชื่อถูกไหม, หรือลืมใส่ using namespace std; / #include ที่เกี่ยวข้องหรือไม่';
    if (['cin', 'cout', 'endl'].includes(name)) {
      tip = 'ลืม #include <iostream> หรือลืมเขียน using namespace std; ไว้ด้านบน';
    } else if (name === 'setprecision' || name === 'fixed') {
      tip = 'ลืม #include <iomanip> ด้านบนไฟล์';
    } else if (name === 'sort' || name === 'reverse') {
      tip = 'ลืม #include <algorithm> ด้านบนไฟล์';
    } else if (name === 'vector') {
      tip = 'ลืม #include <vector> ด้านบนไฟล์';
    } else if (name === 'ifstream' || name === 'ofstream') {
      tip = 'ลืม #include <fstream> ด้านบนไฟล์';
    }
    return {
      title: `ไม่รู้จักชื่อ${name ? ` '${name}'` : ''} (Not Declared)`,
      explanation: name
        ? `คอมไพเลอร์หาตัวแปร ฟังก์ชัน หรือคำสั่งชื่อ '${name}' ไม่เจอ`
        : 'ใช้ตัวแปรหรือคำสั่งที่ยังไม่ได้ประกาศไว้',
      tip,
      lineNumber,
    };
  }

  if (rawError.includes("no match for 'operator<<'") || rawError.includes("no match for 'operator>>'")) {
    return {
      title: 'เครื่องหมาย << หรือ >> ใช้ผิดทิศทางหรือผิดชนิดข้อมูล',
      explanation: 'คำสั่ง cout ต้องใช้ << (ชี้ออก) ส่วนคำสั่ง cin ต้องใช้ >> (ชี้เข้า)',
      tip: 'เช็กว่าเขียน cout << ... และ cin >> ... ถูกต้องและไม่ได้สลับลูกศร',
      lineNumber,
    };
  }

  if (rawError.includes("expected '}'") || rawError.includes("expected ')'")) {
    return {
      title: 'ลืมปิดวงเล็บหรือปีกกา { } / ( )',
      explanation: 'จำนวนวงเล็บเปิดกับปิดไม่ครบคู่กัน',
      tip: 'ไล่เช็กปีกกา { } ของ main(), if, for, while และวงเล็บ () ของเงื่อนไขให้ครบทุกคู่',
      lineNumber,
    };
  }

  if (rawError.includes('undefined reference') || rawError.includes('ld returned 1 exit status')) {
    return {
      title: 'หาฟังก์ชันไม่เจอตอน Link (Linker Error)',
      explanation: 'อาจสะกดชื่อฟังก์ชัน int main() ผิด หรือประกาศหัวฟังก์ชันไว้แต่ลืมเขียนเนื้อหาฟังก์ชัน',
      tip: 'ตรวจสอบว่ามีฟังก์ชัน int main() และชื่อฟังก์ชันที่เรียกใช้สะกดตรงกับที่ประกาศไว้เป๊ะ',
      lineNumber,
    };
  }

  if (rawError.includes('SIGSEGV') || rawError.includes('Segmentation fault')) {
    return {
      title: 'เข้าถึงหน่วยความจำเกินขอบเขต (Segmentation Fault)',
      explanation: 'มักเกิดจากการอ้างอิง index ของ Array / Vector เกินขนาดที่จองไว้ หรือใช้ pointer ผิดพลาด',
      tip: 'เช็กขอบเขตลูป for (int i = 0; i < n; i++) ว่าไม่ได้ใช้ <= n จนเกินขนาด vector/array',
      lineNumber,
    };
  }

  if (rawError.includes('SIGFPE')) {
    return {
      title: 'หารด้วยศูนย์ (Floating Point Exception)',
      explanation: 'โปรแกรมพยายามหาร (/) หรือหารเอาเศษ (%) ด้วยเลข 0',
      tip: 'เช็กตัวหารก่อนคำนวณ เช่น if (count > 0) ...',
      lineNumber,
    };
  }

  return {
    title: 'เกิดข้อผิดพลาดในการคอมไพล์หรือรัน C++',
    explanation: 'คอมไพเลอร์ g++ พบข้อผิดพลาดในโค้ด หรือโปรแกรมหยุดทำงานกลางคัน',
    tip: 'ลองอ่านข้อความ Error ต้นฉบับด้านล่างตรงเลขบรรทัดที่แจ้งเพื่อดูรายละเอียดจุดที่ผิด',
    lineNumber,
  };
}
