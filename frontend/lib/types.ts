export type Role = 'Admin' | 'User';

export interface SessionUser {
  id: string;
  username: string;
  name: string;
  role: Role;
  sessionToken?: string;
}

export interface WorkCycle {
  CycleID: string;
  UserID: string;
  Name: string;
  Start_Date: string;
  End_Date: string;
  Required_Work_Days: string;
  Status: string;
}

export interface WorkPlan {
  PlanID: string;
  Submission_ID: string;
  CycleID: string;
  UserID: string;
  Name: string;
  Plan_Date: string;
  Plan_Status: string;
  Notes: string;
  Completed_LogID: string;
  Created_At: string;
  Submitted_At: string;
  Approved_At: string;
}

export interface AttendanceLog {
  LogID: string;
  Date: string;
  Name: string;
  Time_In: string;
  Time_Out: string;
  Task_Report: string;
  Photo_URL: string;
  Status: string;
}

export interface ScheduleRequest {
  ReqID: string;
  CycleID: string;
  UserID: string;
  Name: string;
  Original_Date: string;
  Requested_Date: string;
  Reason: string;
  Status: string;
  Created_At: string;
  Decision_At: string;
}

export interface UserAppData {
  currentCycle: WorkCycle | null;
  workCycles: WorkCycle[];
  workPlans: WorkPlan[];
  attendanceLogs: AttendanceLog[];
  scheduleRequests: ScheduleRequest[];
}

export interface AdminStats {
  activeCycles: number;
  attendanceToday: number;
  pendingPlans: number;
  pendingScheduleRequests: number;
}

export interface AdminAppData {
  stats: AdminStats;
  workCycles: WorkCycle[];
  pendingPlans: WorkPlan[];
  pendingScheduleRequests: ScheduleRequest[];
  attendanceToday: AttendanceLog[];
}

export interface PhotoUploadPayload {
  fileName: string;
  mimeType: string;
  base64Data: string;
}

export type ApiResponse<T> =
  | {
      ok: true;
      data: T;
      message?: string;
    }
  | {
      ok: false;
      error: string;
    };
