import { IsString } from "class-validator";

class VerifyOtpDto {
  @IsString()
  phone: string;
  @IsString()
  code: string;
}
export default VerifyOtpDto;
