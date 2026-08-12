/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class StartMeetingDto {
  @ApiProperty()
  @IsUUID()
  studentId!: string;
}

export class EndMeetingDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}