import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from 'src/modules/auth/dto/create-auth.dto';

export class UpdateAccountSettingDto extends PartialType(CreateUserDto) {}
