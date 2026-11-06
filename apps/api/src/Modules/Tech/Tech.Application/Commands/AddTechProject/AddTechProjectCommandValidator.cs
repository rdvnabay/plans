using FluentValidation;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechProject;

public sealed class AddTechProjectCommandValidator : AbstractValidator<AddTechProjectCommand>
{
    public AddTechProjectCommandValidator()
    {
        RuleFor(command => command.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.Description)
            .MaximumLength(4000);

        RuleFor(command => command.RepoUrl)
            .NotEmpty()
            .Must(BeAbsoluteHttpUrl)
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir depo bağlantısı girilmelidir.");

        RuleFor(command => command.LiveUrl)
            .Must(BeAbsoluteHttpUrl)
            .When(command => !string.IsNullOrWhiteSpace(command.LiveUrl))
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir canlı bağlantısı girilmelidir.");

        RuleFor(command => command.TechStack)
            .Cascade(CascadeMode.Stop)
            .NotNull()
            .Must(stack => stack.Count <= 20);

        RuleForEach(command => command.TechStack)
            .NotEmpty()
            .MaximumLength(50);
    }

    private static bool BeAbsoluteHttpUrl(string? value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri)
        && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
