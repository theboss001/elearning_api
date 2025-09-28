import { TaxeEntity } from '@entities/taxe.entity';
import { CreateTaxCommand } from '@modules/taxes/commands';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger, BadRequestException } from '@nestjs/common';
import { TaxesRepository } from '@repositories/taxes-repository';
import { CountriesRepository } from '@repositories/countries-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import { ExceptionsService } from '@exceptions/exceptions.service';
import { isUUID } from 'class-validator';

@CommandHandler(CreateTaxCommand)
export class CreateTaxHandler implements ICommandHandler<CreateTaxCommand> {
  private readonly logger = new Logger(CreateTaxHandler.name);

  constructor(
    private readonly taxesRepository: TaxesRepository,
    private readonly countriesRepository: CountriesRepository,
    private readonly unitOfWork: UnitOfWorkService,
    private readonly exceptionsService: ExceptionsService,
  ) {}

  async execute(command: CreateTaxCommand): Promise<TaxeEntity> {
    const { countryId, rate, validFrom, validTo } = command;

    // Validate UUID format before database operations
    if (!isUUID(countryId, 4)) {
      this.logger.warn(`Invalid UUID format for countryId: ${countryId}`);
      throw new BadRequestException('Country ID must be a valid UUID');
    }

    // Use Unit of Work for transaction management
    return await this.unitOfWork.executeInTransaction(async (_manager) => {
      // Validate country exists before creating tax
      const countryExists = await this.countriesRepository.exists({
        id: countryId,
      });
      if (!countryExists) {
        this.logger.warn(`Country with ID ${countryId} not found`);
        await this.exceptionsService.NotFoundException(
          'common.countries.notFound',
          undefined,
          'en', // Default language for now, could be passed from command
        );
      }

      // Create the tax within the transaction
      return await this.taxesRepository.createTaxForCountry(
        countryId,
        rate,
        validFrom,
        validTo,
      );
    });
  }
}
