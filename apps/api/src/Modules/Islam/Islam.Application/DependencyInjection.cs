using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;
using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetIslamSummary;
using PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;

namespace PersonalHub.Modules.Islam.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<RecordQuranReadingProgressCommand>, RecordQuranReadingProgressCommandValidator>();
        services.AddScoped<IValidator<UpsertPrayerTrackingCommand>, UpsertPrayerTrackingCommandValidator>();
        services.AddScoped<IValidator<GetQuranReadingQuery>, GetQuranReadingQueryValidator>();
        services.AddScoped<IValidator<GetPrayerTrackingQuery>, GetPrayerTrackingQueryValidator>();

        services.AddQueryHandler<GetIslamSummaryQuery, IslamSummaryDto, GetIslamSummaryQueryHandler>();
        services.AddQueryHandler<GetPrayerTrackingQuery, IReadOnlyList<PrayerTrackingDayDto>, GetPrayerTrackingQueryHandler>();
        services.AddQueryHandler<GetQuranReadingQuery, IReadOnlyList<QuranReadingProgressDayDto>, GetQuranReadingQueryHandler>();
        services.AddQueryHandler<GetQuranReadingProgressQuery, QuranReadingProgressDto, GetQuranReadingProgressQueryHandler>();
        services.AddQueryHandler<GetQuranReadingStartQuery, QuranReadingStartDto, GetQuranReadingStartQueryHandler>();

        services.AddCommandHandler<UpsertPrayerTrackingCommand, PrayerTrackingDayDto, UpsertPrayerTrackingCommandHandler>();
        services.AddCommandHandler<RecordQuranReadingProgressCommand, QuranReadingProgressDayDto, RecordQuranReadingProgressCommandHandler>();
        services.AddCommandHandler<DeleteQuranReadingProgressCommand, DeleteQuranReadingProgressCommandHandler>();

        return services;
    }
}
