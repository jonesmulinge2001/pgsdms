/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { Campus, FinancingMethod, StudyMode } from '@prisma/client';

export class CreateApplicationDto {
  // Section A — personal details
  @ApiProperty() @IsString() fullName!: string;
  @ApiProperty() @IsString() nationalIdOrPassport!: string;
  @ApiProperty() @IsString() postalAddress!: string;
  @ApiProperty() @IsString() town!: string;
  @ApiProperty() @IsString() telephone!: string;
  @ApiProperty() @IsEmail() email!: string;
  @ApiProperty() @Type(() => Date) @IsDate() dateOfBirth!: Date;
  @ApiProperty() @IsString() countyOfBirth!: string;
  @ApiProperty() @IsString() citizenship!: string;
  @ApiProperty() @IsString() sex!: string;
  @ApiProperty() @IsString() maritalStatus!: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() religion?: string;
  @ApiProperty() @IsString() nextOfKin!: string;
  @ApiProperty() @IsString() nextOfKinPhone!: string;

  // Programme & financing
  @ApiProperty() @IsString() programme!: string;
  @ApiProperty() @IsString() department!: string;
  @ApiProperty() @IsString() faculty!: string;
  @ApiProperty({ enum: StudyMode }) @IsEnum(StudyMode) mode: StudyMode;
  @ApiProperty({ enum: FinancingMethod }) @IsEnum(FinancingMethod) financingMethod: FinancingMethod;
  @ApiProperty({ required: false }) @IsOptional() @IsString() sponsorName?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsEmail() sponsorEmail?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() sponsorAddress?: string;
  @ApiProperty({ enum: Campus }) @IsEnum(Campus) preferredCampus: Campus;
}