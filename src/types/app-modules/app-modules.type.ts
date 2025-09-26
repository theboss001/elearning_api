import {
  Type,
  DynamicModule,
  ForwardReference,
  Abstract,
  Provider,
} from '@nestjs/common';

export type ProvidersType = Provider[];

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
