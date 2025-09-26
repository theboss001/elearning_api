import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UnitOfWorkService } from './unit-of-work/unit-of-work.service';
import { CountriesRepository } from './countries-repository/countries-repository';
import { CountryEntity } from '@entities/country.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CountryEntity,
      // Add other entities here as needed
    ]),
  ],
  providers: [
    UnitOfWorkService,
    CountriesRepository,
    // Add other repositories here as needed
  ],
  exports: [
    UnitOfWorkService,
    CountriesRepository,
    // Add other repositories here as needed
  ],
})
export class RepositoriesModule {}
