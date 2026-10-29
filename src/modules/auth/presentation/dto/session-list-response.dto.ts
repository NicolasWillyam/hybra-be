import { Session } from '../../domain/entities/session.entity';
import { SessionResponseDto } from './session-response.dto';

export class SessionListResponseDto {
  items: SessionResponseDto[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;

  static fromResult(
    result: {
      items: Session[];
      total: number;
    },
    page: number,
    limit: number,
    currentSessionId: string,
  ): SessionListResponseDto {
    const response = new SessionListResponseDto();

    response.items = result.items.map((session) =>
      SessionResponseDto.fromDomain(session, currentSessionId),
    );

    response.page = page;
    response.limit = limit;
    response.total = result.total;
    response.totalPages = Math.ceil(result.total / limit);

    return response;
  }
}
