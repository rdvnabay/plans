using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Sports.Commands.RecordSportSession;

namespace PersonalHub.Application.Modules.Sports.Commands.ImportHuaweiActivities;

public sealed class ImportHuaweiActivitiesCommandHandler(
    RecordSportSessionCommandHandler recordSessionHandler,
    ITransactionRunner transactionRunner,
    TimeProvider timeProvider)
{
    public async Task<List<SportSessionDto>> HandleAsync(
        ImportHuaweiActivitiesCommand command,
        CancellationToken cancellationToken = default)
    {
        if (command.Request.Activities == null || command.Request.Activities.Count == 0)
            throw new ArgumentException("At least one activity is required.", nameof(command));

        var imported = new List<SportSessionDto>(command.Request.Activities.Count);
        await transactionRunner.ExecuteAsync(async token =>
        {
            foreach (var activity in command.Request.Activities)
            {
                var duration = activity.DurationMinutes ??
                    (activity.DurationSeconds.HasValue ? Math.Max(1, activity.DurationSeconds.Value / 60) : 30);
                var distance = activity.DistanceKm ??
                    (activity.DistanceMeters.HasValue ? Math.Round(activity.DistanceMeters.Value / 1000.0, 2) : null);
                var request = new CreateSportSessionRequest(
                    NormalizeBranch(activity.ActivityType),
                    duration,
                    distance,
                    activity.Calories,
                    activity.Note ?? "Huawei Fit 3 Akıllı Saat Verisi",
                    activity.StartTime ?? timeProvider.GetUtcNow().UtcDateTime);

                imported.Add(await recordSessionHandler.HandleAsync(
                    new RecordSportSessionCommand(command.UserId, request), token));
            }
        }, cancellationToken);

        return imported;
    }

    private static string NormalizeBranch(string? activityType)
    {
        if (string.IsNullOrWhiteSpace(activityType))
            return "Koşu";

        var value = activityType.ToLowerInvariant();
        if (value.Contains("run") || value.Contains("koşu") || value.Contains("jogging")) return "Koşu";
        if (value.Contains("walk") || value.Contains("yürüyüş")) return "Yürüyüş";
        if (value.Contains("cycle") || value.Contains("bike") || value.Contains("bisiklet")) return "Bisiklet";
        if (value.Contains("swim") || value.Contains("yüzme")) return "Yüzme";
        if (value.Contains("fitness") || value.Contains("strength") || value.Contains("ağırlık") || value.Contains("workout")) return "Fitness";
        if (value.Contains("yoga") || value.Contains("pilates")) return "Yoga";
        if (value.Contains("football") || value.Contains("futbol")) return "Futbol";
        if (value.Contains("basketball") || value.Contains("basketbol")) return "Basketbol";
        return activityType.Trim();
    }
}
