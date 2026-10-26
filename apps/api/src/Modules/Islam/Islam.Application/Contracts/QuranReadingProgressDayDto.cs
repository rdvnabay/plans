namespace PersonalHub.Modules.Islam.Application.Contracts;

public sealed record QuranReadingProgressDayDto(Guid Id, DateOnly Date, int KhatmNumber, int StartPage, int LastPage);
