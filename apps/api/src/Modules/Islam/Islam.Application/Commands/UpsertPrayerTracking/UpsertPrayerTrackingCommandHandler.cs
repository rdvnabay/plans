using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Islam;
using PersonalHub.Modules.Islam.Application.Abstractions;
using PersonalHub.Modules.Islam.Application.Contracts;

namespace PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;

internal sealed class UpsertPrayerTrackingCommandHandler(
    IPrayerTrackingRepository repository,
    IIslamUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpsertPrayerTrackingCommand, PrayerTrackingDayDto>
{
    public async Task<PrayerTrackingDayDto> HandleAsync(
        UpsertPrayerTrackingCommand command,
        CancellationToken cancellationToken = default)
    {
        var day = await repository.GetByDateAsync(command.UserId, command.Date, cancellationToken);
        var now = timeProvider.GetUtcNow().UtcDateTime;

        if (day is null)
        {
            day = PrayerTrackingDay.Create(PrayerTrackingDayId.New(), command.UserId, command.Date, now);
            repository.Add(day);
        }

        day.Update(
            command.FajrSunnahBefore, command.FajrFard,
            command.DhuhrSunnahBefore, command.DhuhrFard, command.DhuhrSunnahAfter,
            command.AsrSunnahBefore, command.AsrFard,
            command.MaghribFard, command.MaghribSunnahAfter,
            command.IshaSunnahBefore, command.IshaFard, command.IshaSunnahAfter, command.IshaWitr,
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
