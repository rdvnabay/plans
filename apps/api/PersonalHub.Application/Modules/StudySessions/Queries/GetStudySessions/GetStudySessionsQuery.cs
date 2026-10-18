namespace PersonalHub.Application.Modules.StudySessions.Queries.GetStudySessions;

/// <param name="Date">Verilirse yalnız kullanıcının saat dilimine göre o günün kayıtları (eskiden yeniye).</param>
public sealed record GetStudySessionsQuery(string UserId, DateOnly? Date = null);
