using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamNote;
using PersonalHub.Modules.Islam.Application.Commands.AddIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamNote;
using PersonalHub.Modules.Islam.Application.Commands.DeleteIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.DeleteQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.RecordIslamSession;
using PersonalHub.Modules.Islam.Application.Commands.RecordQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Commands.UpdateIslamTopic;
using PersonalHub.Modules.Islam.Application.Commands.UpsertPrayerTracking;
using PersonalHub.Modules.Islam.Application.Contracts;
using PersonalHub.Modules.Islam.Application.Queries.GetIslamSummary;
using PersonalHub.Modules.Islam.Application.Queries.GetPrayerTracking;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReading;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingProgress;
using PersonalHub.Modules.Islam.Application.Queries.GetQuranReadingStart;
using PersonalHub.Modules.Islam.Application.Queries.GetTopicNotes;

namespace PersonalHub.Modules.Islam.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddIslamModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<AddIslamNoteCommand>, AddIslamNoteCommandValidator>();
        services.AddScoped<IValidator<AddIslamTopicCommand>, AddIslamTopicCommandValidator>();
        services.AddScoped<IValidator<UpdateIslamTopicCommand>, UpdateIslamTopicCommandValidator>();
        services.AddScoped<IValidator<RecordIslamSessionCommand>, RecordIslamSessionCommandValidator>();
        services.AddScoped<IValidator<RecordQuranReadingProgressCommand>, RecordQuranReadingProgressCommandValidator>();
        services.AddScoped<IValidator<UpsertPrayerTrackingCommand>, UpsertPrayerTrackingCommandValidator>();
        services.AddScoped<IValidator<GetQuranReadingQuery>, GetQuranReadingQueryValidator>();
        services.AddScoped<IValidator<GetPrayerTrackingQuery>, GetPrayerTrackingQueryValidator>();

        services.AddQueryHandler<GetIslamSummaryQuery, IslamSummaryDto, GetIslamSummaryQueryHandler>();
        services.AddQueryHandler<GetTopicNotesQuery, IReadOnlyList<IslamNoteDto>, GetTopicNotesQueryHandler>();
        services.AddQueryHandler<GetPrayerTrackingQuery, IReadOnlyList<PrayerTrackingDayDto>, GetPrayerTrackingQueryHandler>();
        services.AddQueryHandler<GetQuranReadingQuery, IReadOnlyList<QuranReadingProgressDayDto>, GetQuranReadingQueryHandler>();
        services.AddQueryHandler<GetQuranReadingProgressQuery, QuranReadingProgressDto, GetQuranReadingProgressQueryHandler>();
        services.AddQueryHandler<GetQuranReadingStartQuery, QuranReadingStartDto, GetQuranReadingStartQueryHandler>();

        services.AddCommandHandler<AddIslamNoteCommand, IslamNoteDto, AddIslamNoteCommandHandler>();
        services.AddCommandHandler<DeleteIslamNoteCommand, DeleteIslamNoteCommandHandler>();
        services.AddCommandHandler<RecordIslamSessionCommand, Guid, RecordIslamSessionCommandHandler>();
        services.AddCommandHandler<AddIslamTopicCommand, IslamTopicDto, AddIslamTopicCommandHandler>();
        services.AddCommandHandler<UpdateIslamTopicCommand, IslamTopicDto, UpdateIslamTopicCommandHandler>();
        services.AddCommandHandler<DeleteIslamTopicCommand, DeleteIslamTopicCommandHandler>();
        services.AddCommandHandler<UpsertPrayerTrackingCommand, PrayerTrackingDayDto, UpsertPrayerTrackingCommandHandler>();
        services.AddCommandHandler<RecordQuranReadingProgressCommand, QuranReadingProgressDayDto, RecordQuranReadingProgressCommandHandler>();
        services.AddCommandHandler<DeleteQuranReadingProgressCommand, DeleteQuranReadingProgressCommandHandler>();

        return services;
    }
}
