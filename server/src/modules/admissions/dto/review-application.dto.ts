/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class ReviewApplicationDto {
  @ApiProperty({
    description: 'true = accept/approve this stage, false = reject',
  })
  @IsBoolean()
  accepted!: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  comments?: string;

  @ApiProperty({
    required: false,
    description:
      'Director-only override to proceed past Department stage without both referee reports (§4.4). Logged as an audit event.',
  })
  @IsOptional()
  @IsBoolean()
  directorOverride?: boolean;
}
