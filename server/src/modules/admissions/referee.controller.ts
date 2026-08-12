/* eslint-disable prettier/prettier */
import { Body, Controller, Post, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdmissionsService } from './admissions.service';
import { SubmitRefereeReportDto } from './dto/submit-referee-report.dto';

/**
 * Public endpoint — referees are not system users. Identity and authorization
 * come entirely from the unguessable one-time `accessToken` mailed to them
 * (§4.2 "secure, one-time link"), not from a JWT.
 */
@ApiTags('admissions')
@Controller('admissions/referee-link')
export class RefereesController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Post(':accessToken')
  submit(
    @Param('accessToken') accessToken: string,
    @Body() dto: SubmitRefereeReportDto,
  ) {
    return this.admissionsService.submitRefereeReport(accessToken, dto);
  }
}
