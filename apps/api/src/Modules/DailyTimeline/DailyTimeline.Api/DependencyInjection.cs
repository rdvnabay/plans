using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.DailyTimeline.Api.Contracts;
using PersonalHub.Modules.DailyTimeline.Application;

namespace PersonalHub.Modules.DailyTimeline.Api;

public static class DependencyInjection
{
    public static IMvcBuilder AddDailyTimelineModuleApi(this IMvcBuilder mvcBuilder)
    {
        mvcBuilder.AddApplicationPart(typeof(DailyTimelineController).Assembly);
        mvcBuilder.Services.AddDailyTimelineApplication();
        mvcBuilder.Services.AddValidatorsFromAssemblyContaining<SaveDailyTimelineDayRequestValidator>();
        return mvcBuilder;
    }
}
