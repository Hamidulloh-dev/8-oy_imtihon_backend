import { IsString } from "class-validator";

export class CreateAccountSettingDto {
    @IsString()
    username: string;
}
