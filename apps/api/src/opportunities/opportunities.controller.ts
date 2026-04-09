import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { OpportunitiesService } from './opportunities.service';
import { CreateOpportunityDto } from './dto/create-opportunity.dto';
import { UpdateOpportunityStageDto } from './dto/update-stage.dto';

@Controller('opportunities')
export class OpportunitiesController {
  constructor(private readonly opportunitiesService: OpportunitiesService) {}

  @Get()
  findAll(@Query('workspaceId') workspaceId: string) {
    return this.opportunitiesService.findAll(workspaceId);
  }

  @Post()
  create(@Body() dto: CreateOpportunityDto) {
    return this.opportunitiesService.create(dto);
  }

  @Patch(':id/stage')
  updateStage(
    @Param('id') id: string,
    @Query('workspaceId') workspaceId: string,
    @Body() dto: UpdateOpportunityStageDto,
  ) {
    return this.opportunitiesService.updateStage(id, workspaceId, dto);
  }
}
