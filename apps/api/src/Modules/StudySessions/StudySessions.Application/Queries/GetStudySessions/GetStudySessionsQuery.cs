using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.StudySessions.Application.Contracts;

namespace PersonalHub.Modules.StudySessions.Application.Queries.GetStudySessions;

/// <param name="Date">Verilirse yalnız kullanıcının saat dilimine göre o günün kayıtları (eskiden yeniye).</param>
public sealed record GetStudySessionsQuery(string UserId, DateOnly? Date = null)
    : IQuery<IEnumerable<StudySessionResponse>>;
