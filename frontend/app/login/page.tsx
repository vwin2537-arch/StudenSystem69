import { LoginForm } from '@/components/login-form';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-10">
      <div className="w-full max-w-md rounded-[2rem] border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur sm:p-8">
        <div className="mb-6 text-center">
          <p className="text-sm font-medium text-forest-700">เข้าสู่ระบบ</p>
          <h1 className="mt-2 text-2xl font-bold text-forest-900">ระบบรายงานการปฏิบัติงาน</h1>
          <p className="mt-2 text-sm text-forest-600">ใช้บัญชีของเจ้าหน้าที่หรือแอดมินเพื่อเริ่มต้นใช้งาน</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
