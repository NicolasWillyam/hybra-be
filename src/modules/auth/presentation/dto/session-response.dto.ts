import { Session } from '../../domain/entities/session.entity';
import { SessionStatus } from '../../domain/enums/session-status.enum';

export class SessionResponseDto {
  id: string;
  userId: string;
  deviceId: string;
  status: SessionStatus;
  ipAddress: string | null;
  userAgent: string | null;
  country: string | null;
  expiresAt: Date;
  lastActivityAt: Date | null;
  revokedAt: Date | null;
  revokeReason: string | null;
  createdAt: Date;
  isCurrent: boolean;

  static fromDomain(
    session: Session,
    currentSessionId: string,
  ): SessionResponseDto {
    const response = new SessionResponseDto();

    response.id = session.getId();
    response.userId = session.getUserId();
    response.deviceId = session.getDeviceId();
    response.status = session.getStatus();
    response.ipAddress = session.getIpAddress();
    response.userAgent = session.getUserAgent();
    response.country = session.getCountry();
    response.expiresAt = session.getExpiresAt();
    response.lastActivityAt = session.getLastActivityAt();
    response.revokedAt = session.getRevokedAt();
    response.revokeReason = session.getRevokeReason();
    response.createdAt = session.getCreatedAt();
    response.isCurrent = session.getId() === currentSessionId;

    return response;
  }
}
