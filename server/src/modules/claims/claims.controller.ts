/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { CertifyClaimDto } from './dto/certify-claim.dto';
import { ApproveClaimDto } from './dto/approve-claim.dto';

@ApiTags('claims')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post()
  @Roles(Role.SUPERVISOR)
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateClaimDto) {
    return this.claimsService.create(user, dto);
  }

  @Get('eligible-students')
  @Roles(Role.SUPERVISOR)
  eligibleStudents(@CurrentUser() user: AuthenticatedUser) {
    return this.claimsService.eligibleStudents(user.id);
  }

  @Post(':id/submit')
  @Roles(Role.SUPERVISOR)
  submit(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.claimsService.submit(id, user);
  }

  @Get('mine')
  @Roles(Role.SUPERVISOR)
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.claimsService.myClaims(user.id);
  }

  @Get('cod-queue')
  @Roles(Role.COD)
  codQueue() {
    return this.claimsService.codQueue();
  }

  @Post(':id/cod-review')
  @Roles(Role.COD)
  codReview(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: CertifyClaimDto) {
    return this.claimsService.codReview(id, user, dto);
  }

  @Get('dvc-queue')
  @Roles(Role.DVC_ARSA)
  dvcQueue() {
    return this.claimsService.dvcQueue();
  }

  @Post(':id/dvc-review')
  @Roles(Role.DVC_ARSA)
  dvcReview(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser, @Body() dto: ApproveClaimDto) {
    return this.claimsService.dvcReview(id, user, dto);
  }

  @Get('finance-queue')
  @Roles(Role.FINANCE_OFFICER)
  financeQueue() {
    return this.claimsService.financeQueue();
  }

  @Post(':id/finance-pay')
  @Roles(Role.FINANCE_OFFICER)
  financePay(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.claimsService.financePay(id, user);
  }
}