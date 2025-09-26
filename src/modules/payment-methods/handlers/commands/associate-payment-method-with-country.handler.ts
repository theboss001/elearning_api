import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AssociatePaymentMethodWithCountryCommand } from '@modules/payment-methods/commands/associate-payment-method-with-country.command';
import { PaymentMethodsRepository } from '@repositories/payment-methods-repository/payment-methods-repository';
import { CountryPaymentMethodEntity } from '../../../../entities/country-payment-method.entity';
import { UnitOfWorkService } from '@repositories/unit-of-work/unit-of-work.service';

@CommandHandler(AssociatePaymentMethodWithCountryCommand)
export class AssociatePaymentMethodWithCountryHandler
  implements ICommandHandler<AssociatePaymentMethodWithCountryCommand>
{
  constructor(
    private readonly paymentMethodsRepository: PaymentMethodsRepository,
    private readonly unitOfWork: UnitOfWorkService,
  ) {}

  async execute(
    command: AssociatePaymentMethodWithCountryCommand,
  ): Promise<CountryPaymentMethodEntity> {
    const { paymentMethodId, countryId } = command;
    
    // Use Unit of Work for transaction management
    return await this.unitOfWork.executeInTransaction(async (manager) => {
      // Validate payment method exists
      const paymentMethodExists = await this.paymentMethodsRepository.exists({ id: paymentMethodId });
      if (!paymentMethodExists) {
        throw new Error(`Payment method with ID ${paymentMethodId} not found`);
      }
      
      // Check if association already exists
      const existingAssociation = await this.paymentMethodsRepository.findOne({
        paymentMethodId,
        countryId,
      } as any);
      
      if (existingAssociation) {
        throw new Error(
          `Payment method ${paymentMethodId} is already associated with country ${countryId}`,
        );
      }
      
      // Create the association within the transaction
      return await this.paymentMethodsRepository.associatePaymentMethodWithCountry(
        paymentMethodId,
        countryId,
      );
    });
  }
}
