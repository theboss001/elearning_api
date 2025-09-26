import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfigService } from '@config/database-config/database-config.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { DatabaseConfigModule } from '@config/database-config/database-config.module';
import { CountriesModule } from './modules/countries/countries.module';
import { TaxesModule } from './modules/taxes/taxes.module';
import { PaymentMethodsModule } from './modules/payment-methods/payment-methods.module';

@Module({
  imports: [
    CqrsModule,
    AppConfigModule,
    TypeOrmModule.forRootAsync({
      imports: [DatabaseConfigModule],
      useFactory: (databaseConfigService: DatabaseConfigService) => {
        return databaseConfigService.typeOrmConfig;
      },
      inject: [AppProvidersTokens.APP_DATABASE_CONFIG_SERVICE],
    }),
    CountriesModule,
    TaxesModule,
    PaymentMethodsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
