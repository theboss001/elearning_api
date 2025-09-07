export interface ILanguage {
  name: string;
  nameLocal: string;
  iso6391: string;
  iso6392: string;
  iso6393: string;
}

export interface ICountry {
  name?: string;
  nameLocal?: string;
  code?: string;
  areaSqKm?: number;
  continent?: string;
  region?: string;
  capitalName?: string;
  capitalLatitude?: number;
  capitalLongitude?: number;
  currency?: string;
  currencyLocal?: string;
  currencyCode?: string;
  currencySymbol?: string;
  currencyNumeric?: number;
  currencySubunitValue?: number;
  currencySubunitName?: string;
  flag?: string;
  isLandlocked?: boolean;
  postalCodeFormat?: string;
  postalCodeRegex?: string;
  iso31661Numeric?: number;
  iso31661Alpha2?: string;
  iso31661Alpha3?: string;
  tld?: string;
  vehicleCode?: string;
  languages: ILanguage[];
}
