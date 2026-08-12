-- CreateEnum
CREATE TYPE "Role" AS ENUM ('APPLICANT', 'REFEREE', 'STUDENT', 'SUPERVISOR', 'HOD', 'DEAN', 'COD', 'DIRECTOR_PGS', 'DVC_ARSA', 'FINANCE_OFFICER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'DEPT_REVIEW', 'DEPT_REJECTED', 'FACULTY_REVIEW', 'FACULTY_REJECTED', 'BPGS_REVIEW', 'ADMITTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "Campus" AS ENUM ('CHUKA', 'CHOGORIA', 'IGEMBE', 'EMBU');

-- CreateEnum
CREATE TYPE "StudyMode" AS ENUM ('FULL_TIME', 'PART_TIME');

-- CreateEnum
CREATE TYPE "FinancingMethod" AS ENUM ('SELF_SPONSORED', 'SCHOLARSHIP');

-- CreateEnum
CREATE TYPE "ReviewStage" AS ENUM ('DEPARTMENT', 'FACULTY', 'BPGS');

-- CreateEnum
CREATE TYPE "ReviewDecision" AS ENUM ('ACCEPTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ProgressReportStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'SUPERVISOR_APPROVED', 'SUPERVISOR_REJECTED', 'DIRECTOR_APPROVED', 'DIRECTOR_REJECTED');

-- CreateEnum
CREATE TYPE "ReportPeriodType" AS ENUM ('MONTHLY', 'QUARTERLY');

-- CreateEnum
CREATE TYPE "ReportApprovalStage" AS ENUM ('SUPERVISOR', 'DIRECTOR');

-- CreateEnum
CREATE TYPE "ApprovalDecision" AS ENUM ('APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ClaimStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'COD_CERTIFIED', 'COD_DECLINED', 'DVC_APPROVED', 'DVC_DECLINED', 'PAID');

-- CreateEnum
CREATE TYPE "ClaimLevel" AS ENUM ('DEPARTMENT', 'FACULTY', 'GRADUATE_SCHOOL');

-- CreateEnum
CREATE TYPE "ExaminationType" AS ENUM ('THESIS', 'PROJECT');

-- CreateEnum
CREATE TYPE "ClaimApprovalStage" AS ENUM ('COD', 'DVC_ARSA', 'FINANCE');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT,
    "role" "Role" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "applications" (
    "id" TEXT NOT NULL,
    "applicantId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "nationalIdOrPassport" TEXT NOT NULL,
    "postalAddress" TEXT NOT NULL,
    "town" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "countyOfBirth" TEXT NOT NULL,
    "citizenship" TEXT NOT NULL,
    "sex" TEXT NOT NULL,
    "maritalStatus" TEXT NOT NULL,
    "religion" TEXT,
    "nextOfKin" TEXT NOT NULL,
    "nextOfKinPhone" TEXT NOT NULL,
    "programme" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "faculty" TEXT NOT NULL,
    "mode" "StudyMode" NOT NULL,
    "financingMethod" "FinancingMethod" NOT NULL,
    "sponsorName" TEXT,
    "sponsorEmail" TEXT,
    "sponsorAddress" TEXT,
    "preferredCampus" "Campus" NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'DRAFT',
    "recordHash" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referee_reports" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "refereeUserId" TEXT,
    "refereeName" TEXT NOT NULL,
    "refereeInstitution" TEXT NOT NULL,
    "refereeAddress" TEXT NOT NULL,
    "refereeTelephone" TEXT NOT NULL,
    "refereeEmail" TEXT NOT NULL,
    "knownForDuration" TEXT NOT NULL,
    "knownInCapacity" TEXT NOT NULL,
    "ratings" JSONB NOT NULL,
    "overallRanking" TEXT NOT NULL,
    "comments" TEXT,
    "accessToken" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "referee_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "application_reviews" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "stage" "ReviewStage" NOT NULL,
    "reviewerId" TEXT NOT NULL,
    "decision" "ReviewDecision" NOT NULL,
    "comments" TEXT,
    "recordHash" TEXT NOT NULL,
    "decidedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "application_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "students" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "programme" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "faculty" TEXT NOT NULL,
    "campus" "Campus" NOT NULL,
    "admittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "allocations" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "supervisorId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "progress_reports" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "supervisorId" TEXT NOT NULL,
    "reportingPeriod" TEXT NOT NULL,
    "periodType" "ReportPeriodType" NOT NULL,
    "narrative" TEXT NOT NULL,
    "challenges" TEXT,
    "plannedMilestones" TEXT,
    "cumulativeSummary" TEXT,
    "status" "ProgressReportStatus" NOT NULL DEFAULT 'DRAFT',
    "recordHash" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "progress_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "report_approval_events" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "stage" "ReportApprovalStage" NOT NULL,
    "approverId" TEXT NOT NULL,
    "decision" "ApprovalDecision" NOT NULL,
    "comments" TEXT,
    "recordHash" TEXT NOT NULL,
    "decidedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "report_approval_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supervision_meetings" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "supervisorId" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),
    "durationMins" INTEGER,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supervision_meetings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claims" (
    "id" TEXT NOT NULL,
    "claimantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "allocationId" TEXT,
    "yearOfStudy" INTEGER NOT NULL,
    "department" TEXT NOT NULL,
    "faculty" TEXT NOT NULL,
    "level" "ClaimLevel" NOT NULL,
    "examinationType" "ExaminationType" NOT NULL,
    "servicesRendered" TEXT NOT NULL,
    "amountKes" DECIMAL(12,2) NOT NULL,
    "kraPin" TEXT NOT NULL,
    "bankName" TEXT NOT NULL,
    "accountNumber" TEXT NOT NULL,
    "accountName" TEXT NOT NULL,
    "appointmentLetterUrl" TEXT,
    "status" "ClaimStatus" NOT NULL DEFAULT 'DRAFT',
    "paymentReference" TEXT,
    "recordHash" TEXT,
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "claim_approval_events" (
    "id" TEXT NOT NULL,
    "claimId" TEXT NOT NULL,
    "stage" "ClaimApprovalStage" NOT NULL,
    "approverId" TEXT NOT NULL,
    "decision" "ApprovalDecision" NOT NULL,
    "comments" TEXT,
    "recordHash" TEXT NOT NULL,
    "decidedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "claim_approval_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "fromState" TEXT,
    "toState" TEXT,
    "actorId" TEXT,
    "metadata" JSONB,
    "recordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "applications_status_idx" ON "applications"("status");

-- CreateIndex
CREATE UNIQUE INDEX "referee_reports_accessToken_key" ON "referee_reports"("accessToken");

-- CreateIndex
CREATE INDEX "referee_reports_applicationId_idx" ON "referee_reports"("applicationId");

-- CreateIndex
CREATE INDEX "application_reviews_applicationId_stage_idx" ON "application_reviews"("applicationId", "stage");

-- CreateIndex
CREATE UNIQUE INDEX "students_userId_key" ON "students"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "students_applicationId_key" ON "students"("applicationId");

-- CreateIndex
CREATE INDEX "allocations_studentId_isActive_idx" ON "allocations"("studentId", "isActive");

-- CreateIndex
CREATE INDEX "progress_reports_studentId_status_idx" ON "progress_reports"("studentId", "status");

-- CreateIndex
CREATE INDEX "report_approval_events_reportId_stage_idx" ON "report_approval_events"("reportId", "stage");

-- CreateIndex
CREATE UNIQUE INDEX "supervision_meetings_sessionId_key" ON "supervision_meetings"("sessionId");

-- CreateIndex
CREATE INDEX "supervision_meetings_studentId_startedAt_idx" ON "supervision_meetings"("studentId", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "claims_paymentReference_key" ON "claims"("paymentReference");

-- CreateIndex
CREATE INDEX "claims_studentId_idx" ON "claims"("studentId");

-- CreateIndex
CREATE INDEX "claims_claimantId_status_idx" ON "claims"("claimantId", "status");

-- CreateIndex
CREATE INDEX "claim_approval_events_claimId_stage_idx" ON "claim_approval_events"("claimId", "stage");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_entityId_idx" ON "audit_logs"("entityType", "entityId");

-- AddForeignKey
ALTER TABLE "applications" ADD CONSTRAINT "applications_applicantId_fkey" FOREIGN KEY ("applicantId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referee_reports" ADD CONSTRAINT "referee_reports_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referee_reports" ADD CONSTRAINT "referee_reports_refereeUserId_fkey" FOREIGN KEY ("refereeUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_reviews" ADD CONSTRAINT "application_reviews_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "application_reviews" ADD CONSTRAINT "application_reviews_reviewerId_fkey" FOREIGN KEY ("reviewerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "students" ADD CONSTRAINT "students_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "applications"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "allocations" ADD CONSTRAINT "allocations_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "allocations" ADD CONSTRAINT "allocations_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progress_reports" ADD CONSTRAINT "progress_reports_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "progress_reports" ADD CONSTRAINT "progress_reports_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_approval_events" ADD CONSTRAINT "report_approval_events_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "progress_reports"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "report_approval_events" ADD CONSTRAINT "report_approval_events_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supervision_meetings" ADD CONSTRAINT "supervision_meetings_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supervision_meetings" ADD CONSTRAINT "supervision_meetings_supervisorId_fkey" FOREIGN KEY ("supervisorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_claimantId_fkey" FOREIGN KEY ("claimantId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claim_approval_events" ADD CONSTRAINT "claim_approval_events_claimId_fkey" FOREIGN KEY ("claimId") REFERENCES "claims"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claim_approval_events" ADD CONSTRAINT "claim_approval_events_approverId_fkey" FOREIGN KEY ("approverId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
