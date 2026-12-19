export interface FriendlyError {
  title: string;
  explanation: string;
  tip: string;
  lineNumber?: number;
}

export function translatePythonError(rawError: string): FriendlyError {
  const lineMatch =
    rawError.match(/File "main\.py", line (\d+)/) ||
    rawError.match(/line (\d+)/);
  const lineNumber = lineMatch ? Number(lineMatch[1]) : undefined;

  if (rawError.includes('TIMEOUT_EXCEEDED')) {
    return {
      title: 'โค้ดรันนานเกินไป (Time Limit Exceeded)',
      explanation:
        'โปรแกรมทำงานเกิน 5 วินาที โดยมากเกิดจากลูป while ที่ไม่มีจุดหยุด (Infinite Loop) หรือลืมอัปเดตตัวแปรในเงื่อนไขลูป',
      tip: 'ลองตรวจเช็กคำสั่ง while ว่ามี break หรือมีการเปลี่ยนค่าตัวแปรให้เงื่อนไขเป็นเท็จในที่สุดหรือไม่',
      lineNumber,
    };
  }

  if (rawError.includes('IndentationError') || rawError.includes('TabError')) {
    return {
      title: 'การย่อหน้า (Indentation) ไม่ถูกต้อง',
      explanation:
        'ใน Python การย่อหน้ามีผลต่อโครงสร้างโค้ด เช่น บรรทัดใต้ if, elif, else, for, while, def หรือ with ต้องย่อหน้าเข้าไปให้เท่ากัน',
      tip: 'เช็กบรรทัดที่แจ้งเตือนว่าย่อหน้าเข้าไป 4 ช่องเท่ากันหรือไม่ และอย่าใช้ Tab ผสมกับ Space',
      lineNumber,
    };
  }

  if (rawError.includes('SyntaxError')) {
    let tip =
      'เช็กว่าลืมเครื่องหมาย : หลัง if/for/while/def, ลืมปิดวงเล็บ () หรือลืมปิดเครื่องหมายคำพูด "..." หรือไม่';
    if (rawError.includes("expected ':'")) {
      tip = 'ลืมใส่เครื่องหมายโคลอน : ท้ายบรรทัด if, elif, else, for, while หรือ def';
    } else if (rawError.includes('unterminated string')) {
      tip = 'ลืมปิดเครื่องหมายคำพูด "..." หรือ \'...\' ท้ายข้อความ';
    } else if (rawError.includes('was never closed')) {
      tip = 'เปิดวงเล็บ (, [ หรือ { ไว้แต่ลืมปิดให้ครบคู่';
    }
    return {
      title: 'เขียนผิดไวยากรณ์ภาษา Python (SyntaxError)',
      explanation: 'Python อ่านคำสั่งบรรทัดนี้ไม่เข้าใจ เพราะมีสัญลักษณ์ขาดหรือเกิน',
      tip,
      lineNumber,
    };
  }

  if (rawError.includes('NameError')) {
    const varMatch = rawError.match(/name '([^']+)' is not defined/);
    const varName = varMatch ? varMatch[1] : '';
    return {
      title: `ไม่รู้จักชื่อตัวแปรหรือฟังก์ชัน${varName ? ` '${varName}'` : ''} (NameError)`,
      explanation: varName
        ? `โปรแกรมหาตัวแปรหรือฟังก์ชันชื่อ '${varName}' ไม่เจอ`
        : 'เรียกใช้ตัวแปรหรือฟังก์ชันที่ยังไม่เคยประกาศไว้',
      tip: 'เช็กว่าสะกดชื่อตัวแปรถูกไหม (ตัวพิมพ์เล็ก-ใหญ่ต้องตรงกันเป๊ะ) หรือประกาศตัวแปรนี้ก่อนนำไปใช้หรือยัง',
      lineNumber,
    };
  }

  if (rawError.includes('TypeError')) {
    let tip =
      'ตรวจสอบชนิดข้อมูลของตัวแปร เช่น ข้อความ (str) บวกกับตัวเลข (int/float) ตรงๆ ไม่ได้ ต้องแปลงด้วย int(), float() หรือ str() ก่อน';
    if (rawError.includes('not subscriptable')) {
      tip = 'กำลังใช้เครื่องหมาย [...] กับตัวแปรที่ดึงตำแหน่งไม่ได้ (เช่น ตัวเลข int หรือ None)';
    } else if (rawError.includes('not callable')) {
      tip = 'อาจเผลอตั้งชื่อตัวแปรซ้ำกับฟังก์ชัน เช่น ตั้งตัวแปรชื่อ list = ... หรือ sum = ... แล้วเรียกใช้เป็นฟังก์ชัน';
    }
    return {
      title: 'ชนิดข้อมูลเข้ากันไม่ได้ (TypeError)',
      explanation: 'นำข้อมูลคนละชนิดมาคำนวณหรือส่งให้ฟังก์ชันผิดประเภท',
      tip,
      lineNumber,
    };
  }

  if (rawError.includes('ValueError')) {
    return {
      title: 'แปลงค่าข้อมูลไม่สำเร็จ (ValueError)',
      explanation:
        'มักเกิดจากการเอาข้อความที่ไม่ใช่ตัวเลข (หรือมีช่องว่าง/ทศนิยม) มาแปลงด้วย int() หรือ split() แล้วจำนวนตัวแปรรับไม่เท่ากัน',
      tip: 'ถ้าข้อมูลมีทศนิยมให้ใช้ float() แทน int() และเช็กว่าข้อความที่จะแยกมีจำนวนคอลัมน์ตรงกับที่รับหรือไม่',
      lineNumber,
    };
  }

  if (rawError.includes('ZeroDivisionError')) {
    return {
      title: 'หารด้วยศูนย์ไม่ได้ (ZeroDivisionError)',
      explanation: 'ตัวหารมีค่าเป็น 0 (เช่น len(scores) == 0 แล้วนำไปหารหาค่าเฉลี่ย)',
      tip: 'ลองเช็กเงื่อนไข if count > 0: ก่อนนำมาหาร',
      lineNumber,
    };
  }

  if (rawError.includes('IndexError')) {
    return {
      title: 'อ้างอิงตำแหน่งใน List/String เกินขอบเขต (IndexError)',
      explanation: 'ตำแหน่ง (index) ที่เรียกใช้มีค่ามากกว่าหรือเท่ากับจำนวนสมาชิกที่มีอยู่จริง',
      tip: 'จำไว้ว่า Python นับตำแหน่งแรกเริ่มที่ 0 ดังนั้นลิสต์ที่มี 3 ตัว จะมี index คือ 0, 1, 2 เท่านั้น',
      lineNumber,
    };
  }

  if (rawError.includes('KeyError')) {
    const keyMatch = rawError.match(/KeyError:\s*([^\n]+)/);
    const keyName = keyMatch ? keyMatch[1].trim() : '';
    return {
      title: `ไม่พบคีย์หรือชื่อคอลัมน์ ${keyName} (KeyError)`,
      explanation:
        'กำลังดึงค่าจาก Dictionary หรือคอลัมน์ใน Pandas DataFrame ด้วยชื่อที่ไม่มีอยู่จริง',
      tip: 'เช็กตัวสะกดและตัวพิมพ์เล็ก-ใหญ่ของชื่อคีย์/ชื่อคอลัมน์ในไฟล์ CSV หรือใช้ .get(key, ค่าเริ่มต้น) สำหรับ Dictionary',
      lineNumber,
    };
  }

  if (rawError.includes('FileNotFoundError')) {
    return {
      title: 'หาไฟล์ไม่เจอ (FileNotFoundError)',
      explanation: 'ชื่อไฟล์ที่ส่งให้ open() หรือ pd.read_csv() ไม่ตรงกับไฟล์ที่มีอยู่ในโจทย์',
      tip: 'ตรวจดูชื่อไฟล์และนามสกุล (.txt / .csv) ในแท็บ "ไฟล์ข้อมูลจำลอง" ให้สะกดตรงกันทุกตัวอักษร',
      lineNumber,
    };
  }

  if (rawError.includes('EOFError')) {
    return {
      title: 'รับค่า input() เกินจำนวนบรรทัดที่มี (EOFError)',
      explanation:
        'โปรแกรมเรียกคำสั่ง input() มากกว่าจำนวนบรรทัดของข้อมูลที่โจทย์ส่งเข้ามา',
      tip: 'เช็กว่าเรียก input() เกินจำเป็น หรือในลูป while ลืมเงื่อนไขหยุดรับค่าหรือไม่',
      lineNumber,
    };
  }

  if (rawError.includes('AttributeError')) {
    return {
      title: 'เรียกใช้เมธอดหรือคุณสมบัติที่ไม่มีอยู่ (AttributeError)',
      explanation: 'ตัวแปรชนิดนี้ไม่มีคำสั่งหลังจุด (.) ที่คุณเรียกใช้ หรือตัวแปรมีค่าเป็น None',
      tip: 'เช็กตัวสะกดชื่อเมธอด เช่น .append(), .split(), .strip(), .fillna() หรือเช็กว่าตัวแปรเป็นชนิดที่คิดไว้จริงไหม',
      lineNumber,
    };
  }

  if (rawError.includes('ModuleNotFoundError')) {
    return {
      title: 'ไม่พบไลบรารีที่ import (ModuleNotFoundError)',
      explanation: 'ระบบไม่สามารถโหลดโมดูลที่คุณพิมพ์หลังคำสั่ง import ได้',
      tip: 'เช็กตัวสะกดชื่อไลบรารี เช่น import numpy as np หรือ import pandas as pd',
      lineNumber,
    };
  }

  return {
    title: 'เกิดข้อผิดพลาดขณะรันโปรแกรม (Runtime Error)',
    explanation: 'โปรแกรมหยุดทำงานกลางคันเนื่องจากเกิดข้อผิดพลาดระหว่างรัน',
    tip: 'ลองอ่านบรรทัดล่างสุดของข้อความ Error ด้านล่างเพื่อดูสาเหตุและเลขบรรทัดที่ผิด',
    lineNumber,
  };
}
