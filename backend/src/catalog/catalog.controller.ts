import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../auth/jwt-auth.guard';
import { CatalogService } from './catalog.service';
import { CatalogQueryDto, CreateReviewDto } from './dto/catalog.dto';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  findAll(@Query() query: CatalogQueryDto) {
    return this.catalogService.findAll(query);
  }

  @Get('facets')
  getFacets() {
    return this.catalogService.getFacets();
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':slug')
  findBySlug(
    @Param('slug') slug: string,
    @Request() req: { user?: { id: string } | null },
  ) {
    return this.catalogService.findBySlug(slug, req.user?.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':slug/reviews')
  addReview(
    @Param('slug') slug: string,
    @Request() req: { user: { id: string } },
    @Body() dto: CreateReviewDto,
  ) {
    return this.catalogService.addReview(slug, req.user.id, dto);
  }
}

