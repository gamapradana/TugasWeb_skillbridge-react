import {
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class GenerateJobDto {
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description!: string;
}
