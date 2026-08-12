/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ApproveClaimDto {
  @ApiProperty({ description: 'true = approve payment, false = decline' })
  @IsBoolean()
  approved!: boolean;

  @ApiProperty({
    required: false,
    description: 'Reason — required in practice when declined',
  })
  @IsOptional()
  @IsString()
  comments?: string;
}
