import { IsEmail, IsNotEmpty, MaxLength } from 'class-validator';

export class RequestRegistrationOtpDto {
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(254)
  email: string;
}
