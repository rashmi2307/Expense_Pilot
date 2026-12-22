const notFoundHandler = (req, res, next) => {
  const error = new Error('Resource not found')
  error.status = 404
  next(error)
}

const knownErrorResponses = {
  INVALID_EXPENSE_ID: {
    statusCode: 400,
    message: 'Invalid expense ID',
  },
  INVALID_EXPENSE_BODY: {
    statusCode: 400,
    message: 'Expense details must be an object',
  },
  INCOMPLETE_EXPENSE: {
    statusCode: 400,
    message: 'All required expense fields must be provided',
  },
  EXPENSE_NOT_FOUND: {
    statusCode: 404,
    message: 'Expense not found',
  },
}

const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error)
  }

  let statusCode = 500
  let message = 'Internal server error'
  const hasKnownErrorCode = Object.prototype.hasOwnProperty.call(
    knownErrorResponses,
    error.code,
  )
  const knownErrorResponse = hasKnownErrorCode
    ? knownErrorResponses[error.code]
    : null

  if (knownErrorResponse) {
    statusCode = knownErrorResponse.statusCode
    message = knownErrorResponse.message
  } else if (error.name === 'ValidationError') {
    statusCode = 400
    message = 'Invalid expense data'
  } else if (error.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID or request data'
  } else if (
    error.name === 'DocumentNotFoundError' ||
    error.status === 404 ||
    error.statusCode === 404
  ) {
    statusCode = 404
    message = 'Resource not found'
  } else if (error.type === 'entity.parse.failed' || error.status === 400) {
    statusCode = 400
    message = 'Invalid request'
  } else if (
    Number.isInteger(error.status) &&
    error.status >= 400 &&
    error.status < 500
  ) {
    statusCode = error.status
    message = 'Request could not be completed'
  }

  const logDetails = {
    method: req.method,
    path: req.path,
    statusCode,
    error: error.message,
  }

  if (statusCode >= 500) {
    console.error('Request failed:', logDetails, error.stack)
  } else {
    console.warn('Request rejected:', logDetails)
  }

  return res.status(statusCode).json({ message })
}

module.exports = {
  notFoundHandler,
  errorHandler,
}