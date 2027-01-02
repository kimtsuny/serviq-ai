import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { JwtPayload } from '../auth/types/jwt-payload.js';
import type { CreateEmployeeDto } from './dto/create-employee.dto.js';
import { EmployeesController } from './employees.controller.js';
import type {
  CreateEmployeeActor,
  EmployeesService,
  EmployeeSummary,
} from './employees.service.js';

describe('EmployeesController', () => {
  let controller: EmployeesController;
  let listByOrganization: ReturnType<
    typeof vi.fn<(organizationId: string) => Promise<EmployeeSummary[]>>
  >;
  let createEmployee: ReturnType<
    typeof vi.fn<
      (
        actor: CreateEmployeeActor,
        dto: CreateEmployeeDto,
      ) => Promise<EmployeeSummary>
    >
  >;

  beforeEach(() => {
    listByOrganization =
      vi.fn<(organizationId: string) => Promise<EmployeeSummary[]>>();
    createEmployee =
      vi.fn<
        (
          actor: CreateEmployeeActor,
          dto: CreateEmployeeDto,
        ) => Promise<EmployeeSummary>
      >();
    controller = new EmployeesController({
      listByOrganization,
      createEmployee,
    } as unknown as EmployeesService);
  });

  it('lists employees strictly for the authenticated user organizationId', async () => {
    const now = new Date('2027-01-02T08:00:00.000Z');
    const employees: EmployeeSummary[] = [
      {
        id: 'user-1',
        email: 'owner@org-a.example.com',
        name: 'Owner A',
        role: 'OWNER',
        createdAt: now,
        updatedAt: now,
      },
    ];
    listByOrganization.mockResolvedValue(employees);

    const user: JwtPayload = {
      sub: 'user-1',
      organizationId: 'org-a',
      role: 'OWNER',
    };

    const result = await controller.list(user);

    expect(listByOrganization).toHaveBeenCalledTimes(1);
    expect(listByOrganization).toHaveBeenCalledWith('org-a');
    expect(result).toEqual(employees);
  });

  it('delegates employee creation with authenticated actor organizationId and role', async () => {
    const now = new Date('2027-01-02T09:00:00.000Z');
    const dto: CreateEmployeeDto = {
      name: 'New Agent',
      email: 'new-agent@org-a.example.com',
      password: 'StrongPassword123!',
      role: 'AGENT',
    };
    const created: EmployeeSummary = {
      id: 'user-2',
      email: dto.email,
      name: dto.name,
      role: dto.role,
      createdAt: now,
      updatedAt: now,
    };
    createEmployee.mockResolvedValue(created);

    const user: JwtPayload = {
      sub: 'user-1',
      organizationId: 'org-a',
      role: 'ADMIN',
    };

    const result = await controller.create(user, dto);

    expect(createEmployee).toHaveBeenCalledTimes(1);
    expect(createEmployee).toHaveBeenCalledWith(
      { organizationId: 'org-a', role: 'ADMIN' },
      dto,
    );
    expect(result).toEqual(created);
  });
});
