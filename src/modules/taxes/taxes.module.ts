import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaxesController } from '@controllers/taxes/taxes.controller';
import { TaxesRepository } from '@repositories/taxes-repository/taxes-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work/unit-of-work.service';

// Commands
import { CreateTaxHandler } from './handlers/commands/create-tax.handler';
import { UpdateTaxHandler } from './handlers/commands/update-tax.handler';
import { DeleteTaxHandler } from './handlers/commands/delete-tax.handler';

// Queries
import { GetAllTaxesHandler } from './handlers/queries/get-all-taxes.handler';
import { GetTaxesByCountryHandler } from './handlers/queries/get-taxes-by-country.handler';

// Import the TaxeEntity
import { TaxeEntity } from '@entities/taxe.entity';

const CommandHandlers = [CreateTaxHandler, UpdateTaxHandler, DeleteTaxHandler];

const QueryHandlers = [GetAllTaxesHandler, GetTaxesByCountryHandler];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([TaxeEntity])],
  controllers: [TaxesController],
  providers: [TaxesRepository, UnitOfWorkService, ...CommandHandlers, ...QueryHandlers],
  exports: [TaxesRepository],
})
export class TaxesModule {}
