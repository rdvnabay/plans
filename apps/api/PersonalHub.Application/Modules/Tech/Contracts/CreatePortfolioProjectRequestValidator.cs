using FluentValidation;
using PersonalHub.Application.Modules.Tech.Contracts;

namespace PersonalHub.Application.Modules.Tech.Contracts;

public sealed class CreatePortfolioProjectRequestValidator : AbstractValidator<CreatePortfolioProjectRequest>
{
    public CreatePortfolioProjectRequestValidator()
    {
        RuleFor(request => request.Title).NotEmpty().MaximumLength(200);
        RuleFor(request => request.Description).MaximumLength(4000);
        RuleFor(request => request.RepoUrl).NotEmpty().Must(BeAbsoluteHttpUrl)
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir depo bağlantısı girilmelidir.");
        RuleFor(request => request.LiveUrl).Must(BeAbsoluteHttpUrl)
            .When(request => !string.IsNullOrWhiteSpace(request.LiveUrl))
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir canlı bağlantısı girilmelidir.");
        RuleFor(request => request.TechStack)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(stack => stack.Count <= 20);
        RuleForEach(request => request.TechStack).NotEmpty().MaximumLength(50);
    }

    private static bool BeAbsoluteHttpUrl(string? value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
        (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
