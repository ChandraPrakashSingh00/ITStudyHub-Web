// Error with an HTTP status code. Throw it from any controller:
//   throw new ApiError(404, 'Subject not found');
export default class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
