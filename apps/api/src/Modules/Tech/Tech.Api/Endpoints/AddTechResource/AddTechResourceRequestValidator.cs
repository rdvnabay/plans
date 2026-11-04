using FluentValidation;

namespace PersonalHub.Modules.Tech.Api.Endpoints.AddTechResource;

public sealed class AddTechResourceRequestValidator : AbstractValidator<AddTechResourceRequest>
{
    public AddTechResourceRequestValidator()
    {
        RuleFor(request => request.TopicId)
            .NotEmpty()
            .MaximumLength(100);

        RuleFor(request => request.Title)
            .NotEmpty()
            .MaximumLength(200);

        RuleFor(request => request.Url)
            .NotEmpty()
            .Must(BeAbsoluteHttpUrl)
            .WithMessage("HTTP veya HTTPS ile başlayan geçerli bir bağlantı girilmelidir.");

        RuleFor(request => request.Type)
            .IsInEnum();
    }

    private static bool BeAbsoluteHttpUrl(string value) =>
        Uri.TryCreate(value, UriKind.Absolute, out var uri)
        && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
}