import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class ResendRegistrationOtpDto {
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  email: string;
}
