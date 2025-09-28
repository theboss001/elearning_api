import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseConfigService } from '@config/database-config/database-config.service';
import { AppProvidersTokens } from '@utils/app-constants';
import { DatabaseConfigModule } from '@config/database-config/database-config.module';
import { CountriesModule } from '@modules/countries';
import { PaymentMethodsModule } from '@modules/payment-methods';
import { TaxesModule } from '@modules/taxes';
import { AppController } from '@controllers/app';
import { LanguagesController } from '@controllers/languages';
import { I18nConfigModule } from '@config/i18n';
import { I18nServiceModule } from '@services/i18n';
import { ExceptionsModule } from '@exceptions/Exceptions.module';
import { AppFiltersModule } from '@filters/filters.module';

@Module({
  imports: [
    CqrsModule,
    AppConfigModule,
    I18nConfigModule,
    I18nServiceModule,
    ExceptionsModule,
    AppFiltersModule,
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
  controllers: [AppController, LanguagesController],
  providers: [AppService],
})
export class AppModule {}
