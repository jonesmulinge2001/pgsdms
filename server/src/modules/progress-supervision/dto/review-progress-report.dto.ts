/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ReviewReportDto {
  @ApiProperty({ description: 'true = approve, false = reject' })
  @IsBoolean()
  approved!: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}