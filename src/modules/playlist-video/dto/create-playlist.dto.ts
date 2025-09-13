import { IsNotEmpty, IsNumber } from "class-validator";

export class videoPlaylistDto {
    @IsNumber()
    @IsNotEmpty()
    position: number
    
}