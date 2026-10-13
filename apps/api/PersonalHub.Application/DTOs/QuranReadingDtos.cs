namespace PersonalHub.Application.DTOs;

public sealed record RecordQuranReadingRequest(DateOnly Date, int LastPage);

public sealed record QuranReadingProgressDayDto(Guid Id, DateOnly Date, int KhatmNumber, int StartPage, int LastPage);

public sealed record QuranReadingProgressDto(
    int CurrentKhatmNumber,
    int CompletedKhatms,
    int LastPage,
    int CurrentJuzNumber,
    IReadOnlyList<int> CompletedJuzNumbers,
    int TotalPages);
