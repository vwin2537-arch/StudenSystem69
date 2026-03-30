'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';

import { SectionCard } from '@/components/section-card';
import { StatCard } from '@/components/stat-card';
import type { AdminAppData, SessionUser, UserAppData } from '@/lib/types';

export function DashboardShell() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [appData, setAppData] = useState<UserAppData | AdminAppData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        setIsLoading(true);
        const sessionResponse = await fetch('/api/auth/session', { cache: 'no-store' });
        const sessionJson = (await sessionResponse.json()) as {
          ok: boolean;
          data?: SessionUser;
          error?: string;
        };

        if (!sessionResponse.ok || !sessionJson.ok || !sessionJson.data) {
          throw new Error(sessionJson.error || 'Session หมดอายุ');
        }

        if (cancelled) {
          return;
        }

        setUser(sessionJson.data);

        const appDataResponse = await fetch('/api/app-data', { cache: 'no-store' });
        const appDataJson = (await appDataResponse.json()) as {
          ok: boolean;
          data?: UserAppData | AdminAppData;
          error?: string;
        };

        if (!appDataResponse.ok || !appDataJson.ok || !appDataJson.data) {
          throw new Error(appDataJson.error || 'โหลดข้อมูลระบบไม่สำเร็จ');
        }

        if (!cancelled) {
          setAppData(appDataJson.data);
          setError('');
        }
      } catch (bootstrapError) {
        if (!cancelled) {
          setError(bootstrapError instanceof Error ? bootstrapError.message : 'ไม่สามารถโหลดข้อมูลได้');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const userSummary = useMemo(() => {
    if (!user || user.role !== 'User' || !appData) {
      return null;
    }

    const data = appData as UserAppData;
    const approvedPlans = data.workPlans.filter((plan) => plan.Plan_Status === 'Approved').length;
    const pendingPlans = data.workPlans.filter((plan) => plan.Plan_Status === 'Pending').length;

    return {
      approvedPlans,
      pendingPlans,
      attendanceLogs: data.attendanceLogs.length,
      requests: data.scheduleRequests.length,
    };
  }, [appData, user]);

  async function handleLogout() {
    const response = await fetch('/api/auth/logout', { method: 'POST' });

    if (!response.ok) {
      await Swal.fire({
        icon: 'error',
        title: 'ออกจากระบบไม่สำเร็จ',
      });
      return;
    }

    router.push('/login');
    router.refresh();
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="rounded-3xl border border-white/70 bg-white/90 px-6 py-5 shadow-soft">
          กำลังโหลดข้อมูลแดชบอร์ด...
        </div>
      </main>
    );
  }

  if (error || !user || !appData) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-md rounded-3xl border border-red-100 bg-white/90 p-6 shadow-soft">
          <h1 className="text-lg font-semibold text-forest-900">ไม่สามารถโหลดแดชบอร์ดได้</h1>
          <p className="mt-2 text-sm text-forest-700">{error || 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง'}</p>
          <button
            type="button"
            onClick={() => router.push('/login')}
            className="mt-4 rounded-2xl bg-forest-800 px-4 py-3 text-sm font-semibold text-white"
          >
            ไปหน้า Login
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-8 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 rounded-[2rem] bg-gradient-to-br from-forest-800 to-forest-900 p-6 text-white shadow-soft sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-white/75">ยินดีต้อนรับ</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">{user.name}</h1>
            <p className="mt-2 text-sm text-white/75">
              บทบาท: {user.role} | Username: {user.username}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="rounded-2xl bg-white/15 px-4 py-3 text-sm font-semibold text-white hover:bg-white/20"
          >
            ออกจากระบบ
          </button>
        </header>

        {user.role === 'Admin' ? (
          <AdminView data={appData as AdminAppData} />
        ) : (
          <UserView data={appData as UserAppData} summary={userSummary} />
        )}
      </div>
    </main>
  );
}

function AdminView({ data }: { data: AdminAppData }) {
  return (
    <div className="space-y-6">
      <section className="card-grid">
        <StatCard label="ผู้มาปฏิบัติงานวันนี้" value={data.stats.attendanceToday} />
        <StatCard label="รอบงานที่กำลังดำเนินการ" value={data.stats.activeCycles} />
        <StatCard label="แผนที่รออนุมัติ" value={data.stats.pendingPlans} />
        <StatCard label="คำร้องรอดำเนินการ" value={data.stats.pendingScheduleRequests} />
      </section>

      <SectionCard title="แผนที่รออนุมัติ" description="รายการแผนที่ส่งเข้ามาและยังรอหัวหน้างานพิจารณา">
        <div className="data-list">
          {data.pendingPlans.length === 0 ? (
            <p className="text-sm text-forest-700">ยังไม่มีแผนรออนุมัติ</p>
          ) : (
            data.pendingPlans.slice(0, 8).map((plan) => (
              <div key={plan.PlanID} className="data-item">
                <p className="font-medium text-forest-900">{plan.Name}</p>
                <p className="mt-1 text-sm text-forest-700">
                  วันที่ {plan.Plan_Date} | Submission: {plan.Submission_ID}
                </p>
              </div>
            ))
          )}
        </div>
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="คำร้องขอสลับวัน" description="รายการคำร้องที่ยังรอการอนุมัติหรือไม่อนุมัติ">
          <div className="data-list">
            {data.pendingScheduleRequests.length === 0 ? (
              <p className="text-sm text-forest-700">ยังไม่มีคำร้องที่รอดำเนินการ</p>
            ) : (
              data.pendingScheduleRequests.slice(0, 6).map((request) => (
                <div key={request.ReqID} className="data-item">
                  <p className="font-medium text-forest-900">{request.Name}</p>
                  <p className="mt-1 text-sm text-forest-700">
                    {request.Original_Date} → {request.Requested_Date}
                  </p>
                  <p className="mt-1 text-xs text-forest-600">{request.Reason}</p>
                </div>
              ))
            )}
          </div>
        </SectionCard>

        <SectionCard title="การเช็คชื่อวันนี้" description="รายการการเช็คชื่อของเจ้าหน้าที่ในวันปัจจุบัน">
          <div className="data-list">
            {data.attendanceToday.length === 0 ? (
              <p className="text-sm text-forest-700">ยังไม่มีการเช็คชื่อวันนี้</p>
            ) : (
              data.attendanceToday.map((attendance) => (
                <div key={attendance.LogID} className="data-item">
                  <p className="font-medium text-forest-900">{attendance.Name}</p>
                  <p className="mt-1 text-sm text-forest-700">
                    เข้า {attendance.Time_In || '-'} | ออก {attendance.Time_Out || '-'}
                  </p>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function UserView({ data, summary }: { data: UserAppData; summary: { approvedPlans: number; pendingPlans: number; attendanceLogs: number; requests: number } | null }) {
  return (
    <div className="space-y-6">
      <section className="card-grid">
        <StatCard label="แผนอนุมัติแล้ว" value={summary?.approvedPlans || 0} />
        <StatCard label="แผนรออนุมัติ" value={summary?.pendingPlans || 0} />
        <StatCard label="บันทึกการปฏิบัติงาน" value={summary?.attendanceLogs || 0} />
        <StatCard label="คำร้องที่เคยยื่น" value={summary?.requests || 0} />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="รอบงานปัจจุบัน" description="ข้อมูลรอบงานที่กำลังใช้งานของคุณ">
          {data.currentCycle ? (
            <div className="data-item">
              <p className="font-medium text-forest-900">{data.currentCycle.Name}</p>
              <p className="mt-1 text-sm text-forest-700">
                {data.currentCycle.Start_Date} ถึง {data.currentCycle.End_Date}
              </p>
              <p className="mt-1 text-sm text-forest-700">
                ต้องปฏิบัติงาน {data.currentCycle.Required_Work_Days} วัน
              </p>
            </div>
          ) : (
            <p className="text-sm text-forest-700">ยังไม่มีรอบงานที่กำลังใช้งาน</p>
          )}
        </SectionCard>

        <SectionCard title="ประวัติคำร้องสลับวัน" description="คำร้องล่าสุดของคุณ">
          <div className="data-list">
            {data.scheduleRequests.length === 0 ? (
              <p className="text-sm text-forest-700">ยังไม่มีคำร้อง</p>
            ) : (
              data.scheduleRequests.slice(0, 6).map((request) => (
                <div key={request.ReqID} className="data-item">
                  <p className="font-medium text-forest-900">{request.Status}</p>
                  <p className="mt-1 text-sm text-forest-700">
                    {request.Original_Date} → {request.Requested_Date}
                  </p>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="แผนวันปฏิบัติงานล่าสุด" description="รายการวันทำงานที่ส่งหรือได้รับการอนุมัติล่าสุด">
          <div className="data-list">
            {data.workPlans.length === 0 ? (
              <p className="text-sm text-forest-700">ยังไม่มีแผนวันทำงาน</p>
            ) : (
              data.workPlans.slice(0, 10).map((plan) => (
                <div key={plan.PlanID} className="data-item">
                  <p className="font-medium text-forest-900">{plan.Plan_Date}</p>
                  <p className="mt-1 text-sm text-forest-700">สถานะ: {plan.Plan_Status}</p>
                </div>
              ))
            )}
          </div>
        </SectionCard>

        <SectionCard title="รายงานผลการปฏิบัติงานล่าสุด" description="ประวัติการเช็คชื่อและการรายงานผลของคุณ">
          <div className="data-list">
            {data.attendanceLogs.length === 0 ? (
              <p className="text-sm text-forest-700">ยังไม่มีบันทึกการปฏิบัติงาน</p>
            ) : (
              data.attendanceLogs.slice(0, 10).map((attendance) => (
                <div key={attendance.LogID} className="data-item">
                  <p className="font-medium text-forest-900">{attendance.Date}</p>
                  <p className="mt-1 text-sm text-forest-700">
                    เข้า {attendance.Time_In || '-'} | ออก {attendance.Time_Out || '-'}
                  </p>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
