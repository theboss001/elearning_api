import {
  Type,
  ClassProvider,
  ValueProvider,
  FactoryProvider,
  ExistingProvider,
  DynamicModule,
  ForwardReference,
  Abstract,
  Provider,
} from '@nestjs/common';

export type ProvidersType<T = any> =
  | Type<any>
  | ClassProvider<T>
  | ValueProvider<T>
  | FactoryProvider<T>
  | ExistingProvider<T>;

export type ImportsType = Array<
  Type<any> | DynamicModule | Promise<DynamicModule> | ForwardReference
>;

export type ControllersType = Type<any>[];

export type ExportsType = Array<
  | DynamicModule
  | Promise<DynamicModule>
  | string
  | symbol
  | Provider
  | ForwardReference
  | Abstract<any>
  // eslint-disable-next-line @typescript-eslint/ban-types
  | Function
>;
