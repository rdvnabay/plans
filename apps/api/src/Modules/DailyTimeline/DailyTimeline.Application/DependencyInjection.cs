using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Commands.AddDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.DeleteDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Commands.UpdateDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Internal;
using PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Application.Validation;
using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddDailyTimelineModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<DailyTimelineDayOperations>();

        services.AddScoped<IValidator<SaveDailyTimelineDayRequest>, SaveDailyTimelineDayRequestValidator>();
        services.AddScoped<IValidator<SaveDailyTimelineActivityRequest>, SaveDailyTimelineActivityRequestValidator>();
        services.AddScoped<IValidator<GetDailyTimelineDayQuery>, GetDailyTimelineDayQueryValidator>();
        services.AddScoped<IValidator<SaveDailyTimelineDayCommand>, SaveDailyTimelineDayCommandValidator>();
        services.AddScoped<IValidator<AddDailyTimelineActivityCommand>, AddDailyTimelineActivityCommandValidator>();
        services.AddScoped<IValidator<UpdateDailyTimelineActivityCommand>, UpdateDailyTimelineActivityCommandValidator>();
        services.AddScoped<IValidator<DeleteDailyTimelineActivityCommand>, DeleteDailyTimelineActivityCommandValidator>();

        services.AddQueryHandler<GetDailyTimelineDayQuery, DailyTimelineDayDto?, GetDailyTimelineDayQueryHandler>();

        services.AddCommandHandler<SaveDailyTimelineDayCommand, DailyTimelineDayDto, SaveDailyTimelineDayCommandHandler>();
        services.AddCommandHandler<AddDailyTimelineActivityCommand, AddDailyTimelineActivityResult, AddDailyTimelineActivityCommandHandler>();
        services.AddCommandHandler<UpdateDailyTimelineActivityCommand, DailyTimelineDayDto, UpdateDailyTimelineActivityCommandHandler>();
        services.AddCommandHandler<DeleteDailyTimelineActivityCommand, DeleteDailyTimelineActivityCommandHandler>();

        services.AddScoped<IDailyTimelineRecurringPlanApi, DailyTimelineRecurringPlanApi>();

        return services;
    }
}
