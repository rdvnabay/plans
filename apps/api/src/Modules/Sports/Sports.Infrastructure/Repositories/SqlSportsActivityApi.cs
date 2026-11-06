using PersonalHub.BuildingBlocks.Domain;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.Sports.Contracts;
using PersonalHub.Modules.StudySessions.Application.Abstractions;

namespace PersonalHub.Modules.Sports.Infrastructure.Repositories;

internal sealed class SqlSportsActivityApi(IStudySessionRepository activityRepository) : ISportsActivityApi
{
    public void AddSportSession(
        string userId,
        Guid sessionId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime createdAt) =>
        activityRepository.Add(StudySession.ForSport(
            StudySessionId.New(),
            userId,
            sessionId,
            branch,
            durationMinutes,
            notes,
            sessionDate,
            createdAt));

    public async Task SyncSportSessionAsync(
        string userId,
        Guid sessionId,
        string branch,
        int durationMinutes,
        string? notes,
        DateTime sessionDate,
        DateTime updatedAt,
        CancellationToken cancellationToken = default)
    {
        var entry = await activityRepository.GetBySourceAsync(
            userId,
            sessionId,
            cancellationToken);

        if (entry is null)
        {
            AddSportSession(
                userId,
                sessionId,
                branch,
                durationMinutes,
                notes,
                sessionDate,
                updatedAt);
            return;
        }

        entry.MirrorSport(
            sessionId,
            branch,
            durationMinutes,
            notes,
            sessionDate,
            updatedAt);
    }

    public async Task RemoveSportSessionAsync(
        string userId,
        Guid sessionId,
        CancellationToken cancellationToken = default)
    {
        if (await activityRepository.GetBySourceAsync(userId, sessionId, cancellationToken) is { } entry)
        {
            activityRepository.Remove(entry);
        }
    }
}
