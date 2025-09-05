import { Module } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions-filter';
import { APP_FILTER } from '@nestjs/core';

@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppFiltersModule {}
