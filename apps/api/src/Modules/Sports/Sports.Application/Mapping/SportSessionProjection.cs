using PersonalHub.Domain.Sports;
using PersonalHub.Modules.Sports.Application.Contracts;

namespace PersonalHub.Modules.Sports.Application.Mapping;

internal static class SportSessionProjection
{
    public static SportSessionDto ToDto(SportSession session) => new(
        session.Id.Value,
        session.Branch,
        session.DurationMinutes,
        session.DistanceKm,
        session.CaloriesBurned,
        session.Notes,
        session.SessionDate,
        session.CreatedAt,
        session.PlanBlockId);
}
