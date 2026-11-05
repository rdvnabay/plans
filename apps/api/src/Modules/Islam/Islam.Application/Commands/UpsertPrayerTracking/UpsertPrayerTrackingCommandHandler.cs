using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;

public sealed class UpsertPrayerTrackingCommandHandler(
    IPrayerTrackingRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider,
    IValidator<UpsertPrayerTrackingCommand> validator)
{
    public async Task<PrayerTrackingDayDto> HandleAsync(
        UpsertPrayerTrackingCommand command,
        CancellationToken cancellationToken = default)
    {
        await validator.ValidateAndThrowAsync(command, cancellationToken).ConfigureAwait(false);

        var request = command.Request;
        var day = await repository.GetByDateAsync(command.UserId, request.Date, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;

        if (day is null)
        {
            day = PrayerTrackingDay.Create(Guid.CreateVersion7(), command.UserId, request.Date, now);
            repository.Add(day);
        }

        day.Update(
            request.FajrSunnahBefore, request.FajrFard,
            request.DhuhrSunnahBefore, request.DhuhrFard, request.DhuhrSunnahAfter,
            request.AsrSunnahBefore, request.AsrFard,
            request.MaghribFard, request.MaghribSunnahAfter,
            request.IshaSunnahBefore, request.IshaFard, request.IshaSunnahAfter, request.IshaWitr,
            now);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return new PrayerTrackingDayDto(
            day.Date,
            day.FajrSunnahBefore,
            day.FajrFard,
            day.DhuhrSunnahBefore,
            day.DhuhrFard,
            day.DhuhrSunnahAfter,
            day.AsrSunnahBefore,
            day.AsrFard,
            day.MaghribFard,
            day.MaghribSunnahAfter,
            day.IshaSunnahBefore,
            day.IshaFard,
            day.IshaSunnahAfter,
            day.IshaWitr,
            day.UpdatedAt);
    }
}
