import Link from 'next/link';

const features = [
  {
    title: 'วางแผนวันปฏิบัติงานล่วงหน้า',
    description: 'เลือกวันทำงานล่วงหน้า 30 วันในรอบงาน 90 วัน พร้อมส่งให้แอดมินอนุมัติเป็นชุด',
  },
  {
    title: 'เช็คชื่อและรายงานผลผ่านมือถือ',
    description: 'ลงเวลาเข้างาน เช็คเอาท์ แนบรูป และกรอกรายงานประจำวันจากสมาร์ทโฟนได้สะดวก',
  },
  {
    title: 'Deploy แยกส่วนได้',
    description: 'Frontend พร้อมขึ้น Vercel ส่วน backend ยังเชื่อม Google Apps Script, Google Sheets และ Google Drive',
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-10 sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
        <section className="max-w-2xl">
          <span className="inline-flex rounded-full bg-forest-100 px-4 py-2 text-sm font-medium text-forest-800">
            Erawan National Park Workforce PWA
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-forest-900 sm:text-5xl">
            ระบบวางแผนวันปฏิบัติงาน เช็คชื่อ และรายงานผลการปฏิบัติงาน
          </h1>
          <p className="mt-5 text-lg leading-8 text-forest-700">
            ชุดเริ่มต้นนี้ออกแบบมาให้เป็น Web App และ PWA สำหรับเจ้าหน้าที่ภาคสนามและแอดมิน โดยเชื่อมต่อกับ Google Apps Script เป็น backend หลัก
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/login"
              className="rounded-2xl bg-forest-800 px-5 py-3 text-sm font-semibold text-white shadow-soft hover:bg-forest-900"
            >
              เข้าสู่ระบบ
            </Link>
            <Link
              href="/dashboard"
              className="rounded-2xl border border-forest-200 bg-white px-5 py-3 text-sm font-semibold text-forest-800 hover:border-forest-400"
            >
              ไปที่แดชบอร์ด
            </Link>
          </div>
        </section>

        <section className="grid max-w-2xl gap-4 sm:grid-cols-3 lg:max-w-xl lg:grid-cols-1">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-3xl border border-white/60 bg-white/85 p-5 shadow-soft backdrop-blur">
              <h2 className="text-lg font-semibold text-forest-900">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-forest-700">{feature.description}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
