using PersonalHub.Application.Interfaces;

namespace PersonalHub.Application.Modules.Islam.Queries.GetQuranReadingStart;

public sealed record QuranReadingStartDto(int KhatmNumber, int StartPage);

public sealed class GetQuranReadingStartQueryHandler(IQuranReadingProgressRepository repository)
{
    public async Task<QuranReadingStartDto> HandleAsync(GetQuranReadingStartQuery query, CancellationToken cancellationToken = default)
    {
        var previous = (await repository.GetAllAsync(query.UserId, cancellationToken))
            .Where(item => item.Date < query.Date)
            .OrderBy(item => item.Date)
            .LastOrDefault();

        if (previous is null) return new QuranReadingStartDto(1, 0);
        return previous.LastPage == 604
            ? new QuranReadingStartDto(previous.KhatmNumber + 1, 0)
            : new QuranReadingStartDto(previous.KhatmNumber, previous.LastPage);
    }
}
