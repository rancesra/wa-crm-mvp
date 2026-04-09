import { IsOptional, IsString } from 'class-validator';

export class CreateNoteDto {
  @IsString()
  workspaceId!: string;

  @IsString()
  body!: string;

  @IsOptional()
  @IsString()
  createdById?: string;
}
