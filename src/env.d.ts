/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    state: {
      email?: string;
      address?: {
        street: string;
        city: string;
        zipCode: string;
      };
      currentStep: number;
      orderComplete?: boolean;
    };
  }
}
