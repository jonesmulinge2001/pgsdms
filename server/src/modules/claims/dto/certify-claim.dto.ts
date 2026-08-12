/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CertifyClaimDto {
  @ApiProperty({ description: 'true = certify service was rendered and recommend, false = decline' })
  @IsBoolean()
  certified!: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  comments?: string;
}