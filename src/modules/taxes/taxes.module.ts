import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaxeEntity } from '@entities/taxe.entity';
import { TaxesController } from '@controllers/taxes';
import { TaxesRepository } from '@repositories/taxes-repository';
import { UnitOfWorkService } from '@repositories/unit-of-work';
import {
  //Commands
  CreateTaxHandler,
  UpdateTaxHandler,
  DeleteTaxHandler,
  //Queries
  GetAllTaxesHandler,
  GetTaxesByCountryHandler,
} from './handlers';

// Import the TaxeEntity

const CommandHandlers = [CreateTaxHandler, UpdateTaxHandler, DeleteTaxHandler];

const QueryHandlers = [GetAllTaxesHandler, GetTaxesByCountryHandler];

@Module({
  imports: [CqrsModule, TypeOrmModule.forFeature([TaxeEntity])],
  controllers: [TaxesController],
  providers: [
    TaxesRepository,
    UnitOfWorkService,
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [TaxesRepository],
})
export class TaxesModule {}
