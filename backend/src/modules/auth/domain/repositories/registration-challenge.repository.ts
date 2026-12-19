import { RegistrationChallenge } from '../entities/registration-challenge.entity';

export const REGISTRATION_CHALLENGE_REPOSITORY = Symbol(
  'REGISTRATION_CHALLENGE_REPOSITORY',
);

export interface RegistrationChallengeRepository {
  findByEmail(email: string): Promise<RegistrationChallenge | null>;

  findByTicketHash(ticketHash: string): Promise<RegistrationChallenge | null>;

  save(challenge: RegistrationChallenge): Promise<RegistrationChallenge>;

  deleteByEmail(email: string): Promise<void>;
}
