using CRM.Shared.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public abstract class BaseApiController : ControllerBase
{
    protected IActionResult OkResponse<T>(T data, string? message = null)
    {
        return Ok(ApiResponse<T>.SuccessResponse(data, message));
    }

    protected IActionResult CreatedResponse<T>(string actionName, object routeValues, T data, string? message = null)
    {
        return CreatedAtAction(actionName, routeValues, ApiResponse<T>.SuccessResponse(data, message));
    }

    protected IActionResult NotFoundResponse(string message = "Resource not found.")
    {
        return NotFound(ApiResponse<object>.ErrorResponse(message));
    }

    protected IActionResult BadRequestResponse(string message, List<string>? errors = null)
    {
        return BadRequest(ApiResponse<object>.ErrorResponse(message, errors));
    }
}
