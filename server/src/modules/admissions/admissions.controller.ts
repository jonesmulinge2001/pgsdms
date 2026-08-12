/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable prettier/prettier */
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ReviewStage } from '@prisma/client';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import {
  CurrentUser,
  AuthenticatedUser,
} from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { AdmissionsService } from './admissions.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { ReviewApplicationDto } from './dto/review-application.dto';

@ApiTags('admissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admissions/applications')
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Post()
  @Roles(Role.APPLICANT)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateApplicationDto,
  ) {
    return this.admissionsService.createDraft(user.id, dto);
  }

  @Post(':id/submit')
  @Roles(Role.APPLICANT)
  submit(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.admissionsService.submit(id, user);
  }

  @Post(':id/referees')
  @Roles(Role.APPLICANT)
  inviteReferee(
    @Param('id') id: string,
    @Body()
    body: {
      refereeName: string;
      refereeEmail: string;
      refereeInstitution: string;
      refereeAddress: string;
      refereeTelephone: string;
    },
  ) {
    return this.admissionsService.createRefereeInvite(id, body);
  }

  @Get('mine')
  @Roles(Role.APPLICANT)
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.admissionsService.findMine(user.id);
  }

  @Get('queue')
  @Roles(Role.HOD, Role.DEAN, Role.DIRECTOR_PGS)
  queue(@Query('stage') stage: ReviewStage) {
    return this.admissionsService.findQueue(stage);
  }

  @Post(':id/review')
  @Roles(Role.HOD, Role.DEAN, Role.DIRECTOR_PGS)
  review(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ReviewApplicationDto,
  ) {
    return this.admissionsService.review(id, user, dto);
  }
}
