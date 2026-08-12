import { ApplicationStatus } from '../../../core/models/auth.model';

export interface Application {
  id: string;
  fullName: string;
  programme: string;
  department: string;
  faculty: string;
  mode: 'FULL_TIME' | 'PART_TIME';
  financingMethod: 'SELF_SPONSORED' | 'SCHOLARSHIP';
  preferredCampus: 'CHUKA' | 'CHOGORIA' | 'IGEMBE' | 'EMBU';
  status: ApplicationStatus;
  createdAt: string;
  submittedAt?: string;
}

export interface CreateApplicationPayload {
  fullName: string;
  nationalIdOrPassport: string;
  postalAddress: string;
  town: string;
  telephone: string;
  email: string;
  dateOfBirth: string;
  countyOfBirth: string;
  citizenship: string;
  sex: string;
  maritalStatus: string;
  religion?: string;
  nextOfKin: string;
  nextOfKinPhone: string;
  programme: string;
  department: string;
  faculty: string;
  mode: 'FULL_TIME' | 'PART_TIME';
  financingMethod: 'SELF_SPONSORED' | 'SCHOLARSHIP';
  sponsorName?: string;
  sponsorEmail?: string;
  sponsorAddress?: string;
  preferredCampus: 'CHUKA' | 'CHOGORIA' | 'IGEMBE' | 'EMBU';
}

export interface ReviewApplicationPayload {
  accepted: boolean;
  comments?: string;
  directorOverride?: boolean;
}