using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using PersonalHub.BuildingBlocks.Web;
using PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;
using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;

namespace PersonalHub.Modules.Islam.Api;

[ApiController]
[Route("api/v1/islam/prayer-tracking")]
public sealed class PrayerTrackingController : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetRange(
        [FromQuery] DateOnly from,
        [FromQuery] DateOnly to,
        [FromServices] IValidator<GetPrayerTrackingQuery> validator,
        [FromServices] GetPrayerTrackingQueryHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var query = new GetPrayerTrackingQuery(currentUser.Id, from, to);
        var validation = await validator.ValidateAsync(query, cancellationToken);
        if (!validation.IsValid)
            return BadRequest(new ValidationProblemDetails(validation.ToDictionary()));

        var result = await handler.HandleAsync(query, cancellationToken);
        return Ok(new { data = result });
    }

    [HttpPut]
    public async Task<IActionResult> Upsert(
        [FromBody] UpsertPrayerTrackingRequest request,
        [FromServices] UpsertPrayerTrackingCommandHandler handler,
        [FromServices] ICurrentUser currentUser,
        CancellationToken cancellationToken = default)
    {
        var result = await handler.HandleAsync(new UpsertPrayerTrackingCommand(currentUser.Id, request), cancellationToken);
        return Ok(new { data = result });
    }
}
