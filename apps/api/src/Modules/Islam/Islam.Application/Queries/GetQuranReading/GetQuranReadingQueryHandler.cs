using FluentValidation;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;

public sealed class GetQuranReadingQueryHandler(IQuranReadingProgressRepository repository, IValidator<GetQuranReadingQuery> validator)
{
    public async Task<IReadOnlyList<QuranReadingProgressDayDto>> HandleAsync(GetQuranReadingQuery query, CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(query, cancellationToken).ConfigureAwait(false);

        var records = await repository.GetAllAsync(query.UserId, cancellationToken);
        var inRange = records.Where(item => item.Date >= query.From && item.Date <= query.To).ToArray();
        return inRange.Select(item =>
        {
            var previous = records.Where(candidate => candidate.Date < item.Date).OrderBy(candidate => candidate.Date).LastOrDefault();
            var startPage = previous is null || previous.LastPage == QuranReadingProgressDay.TotalPages || previous.KhatmNumber != item.KhatmNumber
                ? 0
                : Math.Min(previous.LastPage, item.LastPage);
            return new QuranReadingProgressDayDto(item.Id, item.Date, item.KhatmNumber, startPage, item.LastPage);
        }).ToArray();
    }
}
