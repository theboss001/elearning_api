import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreatePaymentMethodWithCountryCommand } from '@modules/payment-methods/commands/create-payment-method-with-country.command';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { PaymentMethodEntity } from '../../../../entities/payment-method.entity';
import { UnitOfWorkService } from '@repositories/unit-of-work/unit-of-work.service';

@CommandHandler(CreatePaymentMethodWithCountryCommand)
export class CreatePaymentMethodWithCountryHandler
  implements ICommandHandler<CreatePaymentMethodWithCountryCommand>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
    private readonly unitOfWork: UnitOfWorkService,
  ) {}

  async execute(
    command: CreatePaymentMethodWithCountryCommand,
  ): Promise<{ paymentMethod: PaymentMethodEntity; association: any }> {
    const { provider, type, isActivated, countryId } = command;
    
    // Use Unit of Work for transaction management
    return await this.unitOfWork.executeInTransaction(async (manager) => {
      // Check if payment method with same provider and type already exists
      const existingPaymentMethod = await this.paymentMethodsRepository.findOne({
        provider,
        type,
      } as any);
      
      let paymentMethod: PaymentMethodEntity;
      
      if (existingPaymentMethod) {
        // Use existing payment method
        paymentMethod = existingPaymentMethod;
        
        // Check if it's already associated with the country
        const existingAssociation = await this.paymentMethodsRepository.findOne({
          paymentMethodId: paymentMethod.id,
          countryId,
        } as any);
        
        if (existingAssociation) {
          throw new Error(
            `Payment method with provider ${provider} and type ${type} is already associated with country ${countryId}`,
          );
        }
      } else {
        // Create new payment method
        paymentMethod = await this.paymentMethodsRepository.createPaymentMethod(
          provider,
          type,
          isActivated,
        );
      }
      
      // Associate payment method with country
      const association = await this.paymentMethodsRepository.associatePaymentMethodWithCountry(
        paymentMethod.id,
        countryId,
      );
      
      return { paymentMethod, association };
    });
  }
}
