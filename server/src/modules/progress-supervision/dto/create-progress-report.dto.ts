/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ReportPeriodType } from '@prisma/client';

export class CreateReportDto {
  @ApiProperty({ example: '2026-08 or 2026-Q3' })
  @IsString()
  reportingPeriod!: string;

  @ApiProperty({ enum: ReportPeriodType })
  @IsEnum(ReportPeriodType)
  periodType!: ReportPeriodType;

  @ApiProperty()
  @IsString()
  narrative!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  challenges?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  plannedMilestones?: string;

  @ApiProperty({ required: false, description: 'Quarterly reports only — cumulative progress across the preceding 3 months (§7.1)' })
  @IsOptional()
  @IsString()
  cumulativeSummary?: string;
}