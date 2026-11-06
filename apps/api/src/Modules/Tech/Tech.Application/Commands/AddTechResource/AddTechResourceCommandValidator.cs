using FluentValidation;

namespace PersonalHub.Modules.Tech.Application.Commands.AddTechResource;

public sealed class AddTechResourceCommandValidator : AbstractValidator<AddTechResourceCommand>
{
    public AddTechResourceCommandValidator()
    {
        RuleFor(command => command.TopicId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(command => command.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(command => command.Url)
            .NotEmpty()
            .Must(BeAbsoluteHttpUrl)
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir bağlantı girilmelidir.");

        RuleFor(command => command.Type)
            .IsInEnum();
    }

    private static bool BeAbsoluteHttpUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri)
        && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}
