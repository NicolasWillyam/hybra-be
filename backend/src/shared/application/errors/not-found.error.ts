import { NotFoundException } from '@nestjs/common';

export class NotFoundError extends NotFoundException {
  constructor(message = 'Resource not found.') {
    super(message);
  }
}
