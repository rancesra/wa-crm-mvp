import { Body, Controller, Get, Post } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { BootstrapWorkspaceDto } from './onboarding.dto';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get('kits')
  getKits() {
    return this.onboardingService.getKits();
  }

  @Post('bootstrap')
  bootstrapWorkspace(@Body() dto: BootstrapWorkspaceDto) {
    return this.onboardingService.bootstrapWorkspace(dto);
  }
}
