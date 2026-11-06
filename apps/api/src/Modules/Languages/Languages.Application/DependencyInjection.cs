using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Languages.Application.Commands.CreateCard;
using PersonalHub.Modules.Languages.Application.Commands.CreateProfile;
using PersonalHub.Modules.Languages.Application.Commands.DeleteCard;
using PersonalHub.Modules.Languages.Application.Commands.DeleteProfile;
using PersonalHub.Modules.Languages.Application.Commands.RecordSession;
using PersonalHub.Modules.Languages.Application.Commands.ReviewCard;
using PersonalHub.Modules.Languages.Application.Commands.UpdateCard;
using PersonalHub.Modules.Languages.Application.Commands.UpdateProfile;
using PersonalHub.Modules.Languages.Application.Contracts;
using PersonalHub.Modules.Languages.Application.Queries.GetCards;
using PersonalHub.Modules.Languages.Application.Queries.GetProfiles;

namespace PersonalHub.Modules.Languages.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddLanguagesModuleApplication(this IServiceCollection services)
    {
        services.AddScoped<IValidator<CreateLanguageProfileCommand>, CreateLanguageProfileCommandValidator>();
        services.AddScoped<IValidator<CreateVocabularyCardCommand>, CreateVocabularyCardCommandValidator>();
        services.AddScoped<IValidator<UpdateLanguageProfileCommand>, UpdateLanguageProfileCommandValidator>();
        services.AddScoped<IValidator<UpdateVocabularyCardCommand>, UpdateVocabularyCardCommandValidator>();
        services.AddScoped<IValidator<ReviewVocabularyCardCommand>, ReviewVocabularyCardCommandValidator>();
        services.AddScoped<IValidator<RecordLanguageSessionCommand>, RecordLanguageSessionCommandValidator>();

        services.AddQueryHandler<GetLanguageProfilesQuery, IReadOnlyList<LanguageProfileDto>, GetLanguageProfilesQueryHandler>();
        services.AddQueryHandler<GetVocabularyCardsQuery, IReadOnlyList<VocabularyCardDto>, GetVocabularyCardsQueryHandler>();

        services.AddCommandHandler<CreateLanguageProfileCommand, LanguageProfileDto, CreateLanguageProfileCommandHandler>();
        services.AddCommandHandler<CreateVocabularyCardCommand, VocabularyCardDto, CreateVocabularyCardCommandHandler>();
        services.AddCommandHandler<UpdateLanguageProfileCommand, UpdatedLanguageProfileDto, UpdateLanguageProfileCommandHandler>();
        services.AddCommandHandler<DeleteLanguageProfileCommand, DeleteLanguageProfileCommandHandler>();
        services.AddCommandHandler<UpdateVocabularyCardCommand, VocabularyCardDto, UpdateVocabularyCardCommandHandler>();
        services.AddCommandHandler<DeleteVocabularyCardCommand, DeleteVocabularyCardCommandHandler>();
        services.AddCommandHandler<ReviewVocabularyCardCommand, VocabularyCardDto, ReviewVocabularyCardCommandHandler>();
        services.AddCommandHandler<RecordLanguageSessionCommand, Guid, RecordLanguageSessionCommandHandler>();

        return services;
    }
}
