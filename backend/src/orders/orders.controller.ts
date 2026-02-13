import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles('WORKER', 'MANAGER', 'ADMIN')
  create(@Body() createOrderDto: CreateOrderDto, @Request() req) {
    return this.ordersService.create(createOrderDto, req.user.sub);
  }

  @Get()
  @Roles('WORKER', 'MANAGER', 'ADMIN')
  findAll(@Request() req) {
    return this.ordersService.findAll(req.user.sub, req.user.role);
  }

  @Get('stats')
  @Roles('WORKER', 'MANAGER', 'ADMIN')
  getStats(@Request() req) {
    return this.ordersService.getStats(req.user.sub, req.user.role);
  }

  @Get(':id')
  @Roles('WORKER', 'MANAGER', 'ADMIN')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.ordersService.findOne(id, req.user.sub, req.user.role);
  }

  @Patch(':id')
  @Roles('WORKER', 'MANAGER', 'ADMIN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOrderDto: UpdateOrderDto,
    @Request() req,
  ) {
    return this.ordersService.update(
      id,
      updateOrderDto,
      req.user.sub,
      req.user.role,
    );
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.ordersService.remove(id, req.user.sub, req.user.role);
  }
}
