import { defineMiddleware } from "astro:middleware";
import fs from "node:fs";
import path from "node:path";

const STATE_FILE = path.join(process.cwd(), "data", "state.json");

function readState() {
  try {
    const data = fs.readFileSync(STATE_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist or is invalid, return default state
    return { currentStep: 1 };
  }
}

export const onRequest = defineMiddleware(async (context, next) => {
  // Read state from JSON file and add to locals
  context.locals.state = readState();

  console.log("state in middleware");

  console.log(context.locals.state);

  // Check if this is an action submission from a form
  if (context.action?.calledFrom === "form") {
    // Execute the action handler
    const response = await next();

    // If the action succeeded and this is a POST request, redirect to GET
    if (context.request.method === "POST") {
      // Get the current URL for redirect
      const url = new URL(context.request.url);

      // Redirect to the same page with GET method
      // This implements the POST/Redirect/GET pattern
      return context.redirect(url.pathname + url.search);
    }

    return response;
  }

  return next();
});
