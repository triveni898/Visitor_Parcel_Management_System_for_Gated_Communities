export class ErrorHandler {
  static getErrorMessage(error: any): string {
    if (!error) {
      return 'An unexpected error occurred';
    }

    // Handle HTTP error responses
    if (error.error) {
      // Backend error response with message
      if (error.error.message) {
        return error.error.message;
      }
      
      // Backend error response with error string
      if (typeof error.error === 'string') {
        return error.error;
      }
    }

    // Handle HTTP status codes
    if (error.status) {
      switch (error.status) {
        case 400:
          return 'Invalid request. Please check your input.';
        case 401:
          return 'Authentication required. Please login again.';
        case 403:
          return 'You do not have permission to perform this action.';
        case 404:
          return 'The requested resource was not found.';
        case 409:
          return 'A conflict occurred. The resource may already exist.';
        case 422:
          return 'Validation error. Please check your input.';
        case 500:
          return 'Server error. Please try again later.';
        case 503:
          return 'Service temporarily unavailable. Please try again later.';
        default:
          return `Error ${error.status}: ${error.statusText || 'An error occurred'}`;
      }
    }

    // Handle network errors
    if (error.message) {
      if (error.message.includes('Network')) {
        return 'Network error. Please check your internet connection.';
      }
      return error.message;
    }

    // Default error message
    return 'An unexpected error occurred. Please try again.';
  }

  static handleApiError(error: any): { message: string; status: number } {
    const message = this.getErrorMessage(error);
    const status = error.status || 500;
    return { message, status };
  }
}


