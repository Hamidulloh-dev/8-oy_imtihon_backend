import { IsString } from "class-validator";

export class loginDto {
    @IsString()
    phone: string
    @IsString()
    session_token: string
}