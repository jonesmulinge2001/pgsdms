import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { CreateApplicationPayload, Application, ReviewApplicationPayload } from '../models/applicaation.model';

@Injectable({ providedIn: 'root' })
export class AdmissionsService {
  private readonly base = `${environment.apiUrl}/admissions/applications`;

  constructor(private http: HttpClient) {}

  create(payload: CreateApplicationPayload) {
    return this.http.post<Application>(this.base, payload);
  }

  submit(applicationId: string) {
    return this.http.post<Application>(`${this.base}/${applicationId}/submit`, {});
  }

  inviteReferee(applicationId: string, referee: { refereeName: string; refereeEmail: string; refereeInstitution: string; refereeAddress: string; refereeTelephone: string }) {
    return this.http.post(`${this.base}/${applicationId}/referees`, referee);
  }

  mine() {
    return this.http.get<Application[]>(`${this.base}/mine`);
  }

  queue(stage: 'DEPARTMENT' | 'FACULTY' | 'BPGS') {
    return this.http.get<Application[]>(`${this.base}/queue`, { params: { stage } });
  }

  review(applicationId: string, payload: ReviewApplicationPayload) {
    return this.http.post<Application>(`${this.base}/${applicationId}/review`, payload);
  }
}