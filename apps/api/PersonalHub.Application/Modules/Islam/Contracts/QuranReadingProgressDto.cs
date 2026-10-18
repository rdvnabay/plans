namespace PersonalHub.Application.Modules.Islam.Contracts;

public sealed record QuranReadingProgressDto(
    int CurrentKhatmNumber,
    int CompletedKhatms,
    int LastPage,
    int CurrentJuzNumber,
    IReadOnlyList<int> CompletedJuzNumbers,
    int TotalPages);
