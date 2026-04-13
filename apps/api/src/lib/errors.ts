export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const errors = {
  notFound: (resource: string) =>
    new AppError(404, "NOT_FOUND", `${resource} not found`),
  badRequest: (message: string) => new AppError(400, "BAD_REQUEST", message),
  internal: (message = "Internal server error") =>
    new AppError(500, "INTERNAL_ERROR", message),
};
