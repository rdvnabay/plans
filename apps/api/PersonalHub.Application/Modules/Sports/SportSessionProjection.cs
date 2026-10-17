using PersonalHub.Application.DTOs;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Sports;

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
