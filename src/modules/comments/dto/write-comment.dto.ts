import { IsOptional, IsString, IsInt } from 'class-validator';

export class CreateCommentDto {
  @IsString()
  content: string;
 
}
