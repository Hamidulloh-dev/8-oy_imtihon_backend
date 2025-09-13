import { Visibility } from "@prisma/client";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class createPlaylistDto{
    @IsString()
    @IsNotEmpty()
    title: string
    
    @IsString()
    @IsOptional()
    description: string
    
    @IsString()
    @IsEnum(Visibility)
    visiblity: Visibility
}