/* eslint-disable prettier/prettier */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export enum RatingScale {
  EXCELLENT = 'EXCELLENT',
  VERY_GOOD = 'VERY_GOOD',
  GOOD = 'GOOD',
  AVERAGE = 'AVERAGE',
  BELOW_AVERAGE = 'BELOW_AVERAGE',
  UNABLE_TO_ASSESS = 'UNABLE_TO_ASSESS',
}

/** Keys correspond to the seven rated attributes on the paper referee form (§4.2). */
export class RatingGridDto {
  @ApiProperty({ enum: RatingScale })
  @IsEnum(RatingScale)
  intellectualCapacity!: RatingScale;
  @ApiProperty({ enum: RatingScale })
  @IsEnum(RatingScale)
  persistenceAndIndependentStudy!: RatingScale;
  @ApiProperty({ enum: RatingScale })
  @IsEnum(RatingScale)
  initiativeAndImaginativeThought!: RatingScale;
  @ApiProperty({ enum: RatingScale })
  @IsEnum(RatingScale)
  promiseOfProductiveScholarship!: RatingScale;
  @ApiProperty({ enum: RatingScale })
  @IsEnum(RatingScale)
  qualityOfPreviousWork!: RatingScale;
  @ApiProperty({ enum: RatingScale })
  @IsEnum(RatingScale)
  oralAndWrittenExpression!: RatingScale;
}

export class SubmitRefereeReportDto {
  @ApiProperty() @IsString() refereeName!: string;
  @ApiProperty() @IsString() refereeInstitution!: string;
  @ApiProperty() @IsString() refereeAddress!: string;
  @ApiProperty() @IsString() refereeTelephone!: string;
  @ApiProperty() @IsEmail() refereeEmail!: string;

  @ApiProperty() @IsString() knownForDuration!: string;
  @ApiProperty() @IsString() knownInCapacity!: string;

  @ApiProperty({ type: RatingGridDto }) @IsObject() ratings!: RatingGridDto;
  @ApiProperty({
    description: 'Top 25% / Top 10% / Top Average / Below Average',
  })
  @IsString()
  overallRanking!: string;

  @ApiProperty({ required: false }) @IsOptional() @IsString() comments?: string;
}
