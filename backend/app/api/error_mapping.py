from app.domain import exceptions as d

HTTP_STATUS = {
    d.BadRequestException: 400,
    d.UnauthorizedException: 401,
    d.ForbiddenException: 403,
    d.NotFoundException: 404,
    d.ConflictException: 409,
    d.AccountLockedException: 429,
    d.IntegrationRejectedError: 422,
    d.IntegrationUnavailableError: 502,
    d.ShippingUnavailableException: 503
}

def status(exc: d.DomainException):

    for cls in type(exc).__mro__:
        if cls in HTTP_STATUS:
            return HTTP_STATUS[cls]

    return 500
