/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { ClaimLevel, ExaminationType } from '@prisma/client';

export class CreateClaimDto {
  @ApiProperty({ description: 'The student this service was rendered for — must be genuinely allocated/assigned to the claimant' })
  @IsUUID()
  studentId!: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  yearOfStudy!: number;

  @ApiProperty()
  @IsString()
  department!: string;

  @ApiProperty()
  @IsString()
  faculty!: string;

  @ApiProperty({ enum: ClaimLevel })
  @IsEnum(ClaimLevel)
  level: ClaimLevel;

  @ApiProperty({ enum: ExaminationType })
  @IsEnum(ExaminationType)
  examinationType: ExaminationType;

  @ApiProperty({ example: 'External examination for PhD thesis' })
  @IsString()
  servicesRendered!: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  amountKes!: number;

  @ApiProperty()
  @IsString()
  kraPin!: string;

  @ApiProperty()
  @IsString()
  bankName!: string;

  @ApiProperty()
  @IsString()
  accountNumber!: string;

  @ApiProperty()
  @IsString()
  accountName!: string;

  @ApiProperty({ required: false, description: 'Reference/URL to the scanned appointment letter — the one attachment this workflow requires' })
  @IsOptional()
  @IsString()
  appointmentLetterUrl?: string;
}