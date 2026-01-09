# การอัพเดทระบบ Farm Sheet

## 📋 สรุปการเปลี่ยนแปลง

### 1. ระบบ Sheet ใหม่
- **เดิม**: แต่ละ User มี Sheet แยกกัน (User_xxxxx)
- **ใหม่**: แต่ละฟาร์มมี Sheet แยกกัน (ชื่อตามชื่อฟาร์ม)
- **ข้อดี**: หลาย User สามารถรายงานในฟาร์มเดียวกันได้ แต่ข้อมูลยังแยกตาม User

### 2. โครงสร้าง Sheet ของฟาร์ม

```
Row 1: ฟาร์ม: [ชื่อฟาร์ม]
Row 2: Headers
  - Report Date
  - User Display Name
  - User ID
  - Size S Eggs
  - Size M Eggs
  - Size L Eggs
  - Damaged Eggs
  - Total Eggs
  - Feed Volume (kg)
  - Dead Chickens
  - Sick Chickens
  - Sick Chicken Causes
  - Current Chicken Count
  - Notes
```

### 3. การแสดงผลจำนวนไข่วันนี้

ระบบจะคำนวณและแสดงจำนวนไข่ทั้งหมดของวันนี้จากทุก User ในฟาร์มเดียวกัน:
- ไข่ไซส์ S
- ไข่ไซส์ M
- ไข่ไซส์ L
- ไข่เสีย
- **รวมทั้งหมด**

## 🔧 ไฟล์ที่แก้ไข

### 1. Google Apps Script: `ChickenFarmReports_Main.gs`

#### ✅ `createFarmSheet(farmName)`
- สร้าง Sheet ใหม่ตามชื่อฟาร์ม
- เพิ่มคอลัมน์ User Display Name และ User ID
- Format headers และข้อมูลฟาร์ม

#### ✅ `saveToSheet(data)`
- บันทึกข้อมูลลง Farm Sheet แทน User Sheet
- รวมข้อมูล userId และ displayName ในแต่ละรายการ

#### ✅ `handleGetHistory(e)`
- ดึงข้อมูลจาก Farm Sheet แทน User Sheet
- กรองข้อมูลตาม userId เพื่อแสดงเฉพาะรายงานของ user นั้น
- **คำนวณจำนวนไข่วันนี้** จากทุก user ในฟาร์มเดียวกัน
- Return: `{ success, reports, consecutiveDays, todayEggs, farmName }`

#### ✅ `calculateConsecutiveDays(userId)`
- อัพเดทเพื่อทำงานกับ Farm Sheet
- กรองข้อมูลตาม userId

### 2. TypeScript Types: `app/types/report.ts`

#### ✅ เพิ่ม Interface `TodayEggs`
```typescript
export interface TodayEggs {
  sizeS: number;
  sizeM: number;
  sizeL: number;
  damaged: number;
  total: number;
}
```

#### ✅ อัพเดท `ReportHistory`
```typescript
export interface ReportHistory {
  reports: ChickenReport[];
  totalReports: number;
  consecutiveDays: number;
  todayEggs?: TodayEggs;
  farmName?: string;
}
```

### 3. Report Service: `app/services/reportService.ts`

#### ✅ อัพเดท `getReportHistory` Return Type
- เพิ่ม `todayEggs` และ `farmName` ใน response

### 4. History Page: `app/history/page.tsx`

#### ✅ เพิ่ม State Management
```typescript
const [todayEggs, setTodayEggs] = useState({ 
  sizeS: 0, sizeM: 0, sizeL: 0, damaged: 0, total: 0 
});
```

#### ✅ อัพเดท Cache Functions
- `loadFromCache`: รองรับ todayEggs
- `saveToCache`: บันทึก todayEggs

#### ✅ อัพเดท `loadHistory`
- รับและ set ข้อมูล todayEggs และ farmName จาก API

#### ✅ เพิ่ม UI Card แสดงจำนวนไข่วันนี้
- การ์ดสีส้ม-เหลืองสวยงาม
- แสดงรวมทั้งหมดและแยกตามไซส์
- แสดงชื่อฟาร์ม

## 📊 ตัวอย่างข้อมูล

### ก่อนอัพเดท (User Sheet)
```
Sheet: User_U1234567
- รายงานของ User A เท่านั้น
```

### หลังอัพเดท (Farm Sheet)
```
Sheet: ฟาร์มไก่แสนสุข
- รายงานจาก User A (วันที่ 8 พ.ย. 2025, S:100, M:150, L:80)
- รายงานจาก User B (วันที่ 8 พ.ย. 2025, S:120, M:130, L:90)
- รายงานจาก User C (วันที่ 7 พ.ย. 2025, S:90, M:140, L:70)

จำนวนไข่วันนี้ (8 พ.ย. 2025):
- ไซส์ S: 220 ฟอง (100 + 120)
- ไซส์ M: 280 ฟอง (150 + 130)
- ไซส์ L: 170 ฟอง (80 + 90)
- รวม: 670 ฟอง
```

## 🎯 ข้อดีของระบบใหม่

1. **การจัดการง่ายขึ้น**: ดู Sheet ตามฟาร์ม ไม่ต้องเปิดหลาย Sheet
2. **ข้อมูลรวมศูนย์**: เห็นข้อมูลทั้งหมดของฟาร์มในที่เดียว
3. **หลาย User ต่อฟาร์ม**: รองรับหลายคนรายงานในฟาร์มเดียวกัน
4. **จำนวนไข่วันนี้**: เห็นผลรวมของทั้งฟาร์มทันที
5. **ยังคงแยก User**: ข้อมูลยังแยกตาม User ชัดเจน

## 🚀 การใช้งาน

### สำหรับ User
1. เข้าหน้า History จะเห็นการ์ด "จำนวนไข่วันนี้" ด้านบน
2. แสดงจำนวนไข่แยกตามไซส์ทั้งหมดของฟาร์มวันนี้
3. รายงานของตัวเองยังคงแสดงแยกได้ตามปกติ

### สำหรับ Admin (Google Sheets)
1. เปิด Sheet ชื่อฟาร์มที่ต้องการ
2. จะเห็นรายงานจากทุก User ในฟาร์มนั้น
3. มีคอลัมน์ User ID เพื่อแยกว่าใครรายงาน

## ⚠️ หมายเหตุ

- ระบบยังคง backward compatible กับ AllReports Sheet
- User Sheet เก่าจะไม่ถูกลบ แต่จะไม่ใช้งานแล้ว
- ข้อมูลเก่าใน AllReports ยังคงอยู่และใช้ได้

## 🔄 การ Deploy

1. เปิด Google Apps Script
2. แทนที่โค้ดใน `ChickenFarmReports_Main.gs`
3. Deploy as web app (version ใหม่)
4. ทดสอบโดยส่งรายงานใหม่
5. ตรวจสอบว่า Farm Sheet ถูกสร้างขึ้นถูกต้อง
