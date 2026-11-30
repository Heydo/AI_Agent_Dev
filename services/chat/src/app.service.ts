import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): { message: string } {
    return { message: `Hello from Chat` };
  }

  getHealth(): { ok: boolean } {
    return { ok: true };
  }
}
