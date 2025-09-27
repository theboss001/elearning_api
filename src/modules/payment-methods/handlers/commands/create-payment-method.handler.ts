import { PaymentMethodEntity } from '@entities/payment-method.entity';
import { CreatePaymentMethodCommand } from '@modules/payment-methods/commands';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';

@CommandHandler(CreatePaymentMethodCommand)
export class CreatePaymentMethodHandler
  implements ICommandHandler<CreatePaymentMethodCommand>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
    private readonly unitOfWork: UnitOfWorkService,
  ) {}

  async execute(
    command: CreatePaymentMethodCommand,
  ): Promise<PaymentMethodEntity> {
    const { provider, type, isActivated } = command;

    // Use Unit of Work for transaction management
    return await this.unitOfWork.executeInTransaction(async (manager) => {
      // Check if payment method with same provider and type already exists
      const existingPaymentMethod = await this.paymentMethodsRepository.findOne(
        {
          provider,
          type,
        } as any,
      );

      if (existingPaymentMethod) {
        throw new Error(
          `Payment method with provider ${provider} and type ${type} already exists`,
        );
      }

      // Create the payment method within the transaction
      return await this.paymentMethodsRepository.createPaymentMethod(
        provider,
        type,
        isActivated,
      );
    });
  }
}
