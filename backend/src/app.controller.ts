import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Health')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'API health check' })
  health() {
    return { name: 'NexusPM API', version: '1.0.0', status: 'ok' };
  }
}
