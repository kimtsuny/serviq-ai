import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import { CreateEmployeeDto } from './dto/create-employee.dto.js';
import {
  EmployeesService,
  type EmployeeSummary,
} from './employees.service.js';

@Controller('employees')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('OWNER', 'ADMIN')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  list(@CurrentUser() user: JwtPayload): Promise<EmployeeSummary[]> {
    return this.employeesService.listByOrganization(user.organizationId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateEmployeeDto,
  ): Promise<EmployeeSummary> {
    return this.employeesService.createEmployee(
      {
        organizationId: user.organizationId,
        role: user.role,
      },
      dto,
    );
  }
}
