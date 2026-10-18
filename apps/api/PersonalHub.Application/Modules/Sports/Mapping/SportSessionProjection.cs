using PersonalHub.Application.Modules.Sports.Contracts;
using PersonalHub.Domain.Sports;

namespace PersonalHub.Application.Modules.Sports.Mapping;

internal static class SportSessionProjection
{
    public static SportSessionDto ToDto(SportSession session) => new(
        session.Id,
        session.Branch,
        session.DurationMinutes,
        session.DistanceKm,
        session.CaloriesBurned,
        session.Notes,
        session.SessionDate,
        session.CreatedAt,
        session.PlanBlockId);
}
