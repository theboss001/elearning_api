import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreatePaymentMethodCommand } from '@modules/payment-methods/commands/create-payment-method.command';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaymentMethodEntity } from '../../../../entities/payment-method.entity';

@CommandHandler(CreatePaymentMethodCommand)
export class CreatePaymentMethodHandler
  implements ICommandHandler<CreatePaymentMethodCommand>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
  ) {}

  async execute(
    command: CreatePaymentMethodCommand,
  ): Promise<PaymentMethodEntity> {
    const { provider, type, isActivated } = command;
    return await this.paymentMethodsRepository.createPaymentMethod(
      provider,
      type,
      isActivated,
    );
  }
}
