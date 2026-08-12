export enum Role {
    APPLICANT = 'APPLICANT',
    REFEREE = 'REFEREE',
    STUDENT = 'STUDENT',
    SUPERVISOR = 'SUPERVISOR',
    HOD = 'HOD',
    DEAN = 'DEAN',
    COD = 'COD',
    DIRECTOR_PGS = 'DIRECTOR_PGS',
    DVC_ARSA = 'DVC_ARSA',
    FINANCE_OFFICER = 'FINANCE_OFFICER',
    ADMIN = 'ADMIN',
  }
  
  export interface AuthUser {
    id: string;
    fullName: string;
    email: string;
    role: Role;
  }
  
  export type ApplicationStatus =
    | 'DRAFT' | 'SUBMITTED' | 'DEPT_REVIEW' | 'DEPT_REJECTED'
    | 'FACULTY_REVIEW' | 'FACULTY_REJECTED' | 'BPGS_REVIEW' | 'ADMITTED' | 'REJECTED';
  
  export type ProgressReportStatus =
    | 'DRAFT' | 'SUBMITTED' | 'SUPERVISOR_APPROVED' | 'SUPERVISOR_REJECTED'
    | 'DIRECTOR_APPROVED' | 'DIRECTOR_REJECTED';
  
  export type ClaimStatus =
    | 'DRAFT' | 'SUBMITTED' | 'COD_CERTIFIED' | 'COD_DECLINED'
    | 'DVC_APPROVED' | 'DVC_DECLINED' | 'PAID';