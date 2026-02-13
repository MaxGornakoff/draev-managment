import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(createOrderDto: CreateOrderDto, userId: number) {
    const order = await this.prisma.order.create({
      data: {
        ...createOrderDto,
        authorId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    return order;
  }

  async findAll(userId: number, userRole: string) {
    // ADMIN видит все заявки
    if (userRole === 'ADMIN') {
      return this.prisma.order.findMany({
        include: {
          author: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    // MANAGER видит все заявки (можно настроить логику команд позже)
    if (userRole === 'MANAGER') {
      return this.prisma.order.findMany({
        include: {
          author: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });
    }

    // WORKER видит только свои заявки
    return this.prisma.order.findMany({
      where: {
        authorId: userId,
      },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number, userId: number, userRole: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Заявка с ID ${id} не найдена`);
    }

    // Проверяем права доступа
    if (userRole === 'WORKER' && order.authorId !== userId) {
      throw new ForbiddenException('Нет доступа к этой заявке');
    }

    return order;
  }

  async update(
    id: number,
    updateOrderDto: UpdateOrderDto,
    userId: number,
    userRole: string,
  ) {
    const order = await this.findOne(id, userId, userRole);

    // Работник может редактировать только свои заявки
    if (userRole === 'WORKER' && order.authorId !== userId) {
      throw new ForbiddenException('Нет прав на редактирование этой заявки');
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id },
      data: updateOrderDto,
      include: {
        author: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });

    return updatedOrder;
  }

  async remove(id: number, userId: number, userRole: string) {
    const order = await this.findOne(id, userId, userRole);

    // Только ADMIN может удалять заявки
    if (userRole !== 'ADMIN') {
      throw new ForbiddenException('Нет прав на удаление заявок');
    }

    await this.prisma.order.delete({
      where: { id },
    });

    return { message: 'Заявка успешно удалена' };
  }

  // Статистика для аналитики
  async getStats(userId: number, userRole: string) {
    const whereClause =
      userRole === 'WORKER' ? { authorId: userId } : undefined;

    const [total, newOrders, inProgress, completed, cancelled] =
      await Promise.all([
        this.prisma.order.count({ where: whereClause }),
        this.prisma.order.count({
          where: { ...whereClause, status: 'NEW' },
        }),
        this.prisma.order.count({
          where: { ...whereClause, status: 'IN_PROGRESS' },
        }),
        this.prisma.order.count({
          where: { ...whereClause, status: 'COMPLETED' },
        }),
        this.prisma.order.count({
          where: { ...whereClause, status: 'CANCELLED' },
        }),
      ]);

    return {
      total,
      byStatus: {
        new: newOrders,
        inProgress,
        completed,
        cancelled,
      },
    };
  }
}
