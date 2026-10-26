using Microsoft.Extensions.DependencyInjection;
using PersonalHub.Modules.Languages.Application.Commands.CreateCard;
using PersonalHub.Modules.Languages.Application.Commands.CreateProfile;
using PersonalHub.Modules.Languages.Application.Commands.DeleteCard;
using PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;
using PersonalHub.Modules.Languages.Application.Commands.RecordSession;
using PersonalHub.Modules.Languages.Application.Commands.ReviewCard;
using PersonalHub.Modules.Languages.Application.Commands.UpdateCard;
using PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;
using PersonalHub.Modules.Languages.Application.Queries.GetCards;
using PersonalHub.Modules.Languages.Application.Queries.GetProfiles;

namespace PersonalHub.Modules.Languages.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesApplication(this IServiceCollection services)
    {
        services.AddScoped<GetLanguageProfilesQueryHandler>();
        services.AddScoped<GetVocabularyCardsQueryHandler>();
        services.AddScoped<CreateLanguageProfileCommandHandler>();
        services.AddScoped<UpdateLanguageProfileCommandHandler>();
        services.AddScoped<DeleteLanguageProfileCommandHandler>();
        services.AddScoped<CreateVocabularyCardCommandHandler>();
        services.AddScoped<UpdateVocabularyCardCommandHandler>();
        services.AddScoped<DeleteVocabularyCardCommandHandler>();
        services.AddScoped<ReviewVocabularyCardCommandHandler>();
        services.AddScoped<RecordLanguageSessionCommandHandler>();
        return services;
    }
}
