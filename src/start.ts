import { createStart, createMiddleware, createCsrfMiddleware } from "@tanstack/react-start";
import { isRedirect } from "@tanstack/react-router";
import { renderErrorPage } from "./lib/error-page";

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (isRedirect(error) || error instanceof Response) {
      throw error;
    }
    if (
      error != null &&
      typeof error === "object" &&
      ("statusCode" in error || "status" in error)
    ) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(error), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, errorMiddleware],
}));
