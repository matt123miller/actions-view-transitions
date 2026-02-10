import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import fs from "node:fs";
import path from "node:path";

const STATE_FILE = path.join(process.cwd(), "data", "state.json");

function readState() {
  try {
    const data = fs.readFileSync(STATE_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return { currentStep: 1 };
  }
}

function writeState(state: any) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
}

export const server = {
  submitEmail: defineAction({
    accept: "form",
    input: z.object({
      email: z.string().email("Please enter a valid email address"),
    }),
    handler: async (input, context) => {
      const state = readState();

      // Store email and advance to step 2
      state.email = input.email;
      state.currentStep = 2;
      writeState(state);
      context.locals.state = readState();

      console.log(readState());
      return {
        success: true,
        redirect: "/checkout",
        email: input.email,
      };
    },
  }),

  submitAddress: defineAction({
    accept: "form",
    input: z.object({
      street: z.string().min(5, "Street address must be at least 5 characters"),
      city: z.string().min(2, "City must be at least 2 characters"),
      zipCode: z
        .string()
        .regex(/^\d{5}(-\d{4})?$/, "ZIP code must be 5 digits (or 5+4 format)"),
    }),
    handler: async (input, context) => {
      const state = readState();

      // Check if step 1 was completed
      if (!state.email) {
        throw new ActionError({
          code: "PRECONDITION_FAILED",
          message: "Please complete step 1 first",
        });
      }

      // Store address and advance to step 3
      state.address = {
        street: input.street,
        city: input.city,
        zipCode: input.zipCode,
      };
      state.currentStep = 3;
      writeState(state);

      context.locals.state = readState();

      return {
        success: true,
        redirect: "/checkout",
        address: {
          street: input.street,
          city: input.city,
          zipCode: input.zipCode,
        },
      };
    },
  }),

  completeCheckout: defineAction({
    accept: "form",
    input: z.object({}),
    handler: async (input, context) => {
      const state = readState();

      // Verify all previous steps completed
      if (!state.email || !state.address || state.currentStep !== 3) {
        throw new ActionError({
          code: "PRECONDITION_FAILED",
          message: "Please complete all previous steps",
        });
      }

      // Mark order as complete
      state.orderComplete = true;
      writeState(state);

      console.log(readState());

      context.locals.state = readState();

      return {
        success: true,
        redirect: "/checkout",
        message: "Order completed successfully!",
        orderDetails: {
          email: state.email,
          address: state.address,
        },
      };
    },
  }),
};
