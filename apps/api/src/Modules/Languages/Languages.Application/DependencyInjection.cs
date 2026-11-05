using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Language.Abstractions;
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

        services.AddScoped(provider => new CreateVocabularyCardCommandHandler(
            provider.GetRequiredService<IVocabularyCardRepository>(),
            provider.GetRequiredService<IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped(provider => new UpdateVocabularyCardCommandHandler(
            provider.GetRequiredService<IVocabularyCardRepository>(),
            provider.GetRequiredService<BuildingBlocks.Application.IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped(provider => new DeleteVocabularyCardCommandHandler(
            provider.GetRequiredService<IVocabularyCardRepository>(),
            provider.GetRequiredService<BuildingBlocks.Application.IUnitOfWork>()));

        services.AddScoped(provider => new ReviewVocabularyCardCommandHandler(
            provider.GetRequiredService<IVocabularyCardRepository>(),
            provider.GetRequiredService<BuildingBlocks.Application.IUnitOfWork>(),
            provider.GetRequiredService<TimeProvider>()));

        services.AddScoped<RecordLanguageSessionCommandHandler>();
        return services;
    }
}
