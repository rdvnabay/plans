using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Domain.Sports;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Sports.Commands.UpdateSportSession;

/// <summary>Spor seansının ortak aktivite günlüğündeki yansımasını eşitler.</summary>
internal static class SportActivityLog
{
    /// <summary>Yansıma varsa günceller; yoksa (ör. eşleştirilemeyen eski kayıt) ekler. Kaydetmez.</summary>
    public static async Task SyncAsync(IStudySessionRepository activityRepository, SportSession session, DateTime now, CancellationToken cancellationToken)
    {
        var entry = await activityRepository.GetBySourceAsync(session.UserId, session.Id, cancellationToken);
        if (entry is null)
        {
            activityRepository.Add(
                StudySession.ForSport(session.UserId, session.Id, session.Branch, session.DurationMinutes, session.Notes, session.SessionDate, now));
            return;
        }

        entry.MirrorSport(session.Id, session.Branch, session.DurationMinutes, session.Notes, session.SessionDate, now);
    }
}
