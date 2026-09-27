import type {
  FastifyError,
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { ApplicationError } from "./application-error.ts";

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    correlationId: string;
    details?: unknown;
  };
}

function sendError(
  request: FastifyRequest,
  reply: FastifyReply,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
) {
  const response: ErrorResponse = {
    error: {
      code,
      message,
      correlationId: request.id,
      ...(details === undefined ? {} : { details }),
    },
  };

  return reply.status(statusCode).send(response);
}

function isValidationError(error: unknown): error is FastifyError {
  return (
    typeof error === "object" &&
    error !== null &&
    "validation" in error &&
    Array.isArray(error.validation)
  );
}

function hasStatusCode(error: unknown): error is { statusCode: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    typeof error.statusCode === "number"
  );
}

export function registerErrorHandling(app: FastifyInstance) {
  app.setNotFoundHandler((request, reply) => {
    request.log.info({ errorCode: "ROUTE_NOT_FOUND" }, "Route not found");
    return sendError(
      request,
      reply,
      404,
      "ROUTE_NOT_FOUND",
      "The requested route was not found.",
    );
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ApplicationError) {
      request.log.warn(
        { errorCode: error.code, statusCode: error.statusCode },
        "Operational request error",
      );
      return sendError(
        request,
        reply,
        error.statusCode,
        error.code,
        error.message,
        error.details,
      );
    }

    if (isValidationError(error)) {
      request.log.info(
        { errorCode: "VALIDATION_ERROR" },
        "Request validation failed",
      );
      return sendError(
        request,
        reply,
        400,
        "VALIDATION_ERROR",
        "The request did not pass validation.",
      );
    }

    if (
      hasStatusCode(error) &&
      error.statusCode >= 400 &&
      error.statusCode < 500
    ) {
      request.log.info(
        { errorCode: "INVALID_REQUEST" },
        "Malformed request rejected",
      );
      return sendError(
        request,
        reply,
        error.statusCode,
        "INVALID_REQUEST",
        "The request could not be processed.",
      );
    }

    request.log.error({ err: error }, "Unhandled request error");
    return sendError(
      request,
      reply,
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  });
}
