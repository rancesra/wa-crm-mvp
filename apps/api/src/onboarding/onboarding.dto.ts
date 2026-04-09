import { BusinessMode, VerticalCode } from '@prisma/client';
import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class BootstrapWorkspaceDto {
  @IsString()
  workspaceName!: string;

  @IsString()
  ownerName!: string;

  @IsEmail()
  ownerEmail!: string;

  @IsEnum(BusinessMode)
  businessMode!: BusinessMode;

  @IsEnum(VerticalCode)
  verticalCode!: VerticalCode;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(200)
  teamSize?: number;
}
