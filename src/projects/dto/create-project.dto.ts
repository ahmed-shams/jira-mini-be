import { IsNotEmpty, IsString } from 'class-validator';
import { User } from '../../auth/user.entity';

export class CreateProjectDto {
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  @IsString()
  adminUser?: User;
}
