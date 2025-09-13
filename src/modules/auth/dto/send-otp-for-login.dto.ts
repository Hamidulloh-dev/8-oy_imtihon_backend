import { IsString } from "class-validator";

export class SendOtpForLogin {
    @IsString()
    phone: string
}