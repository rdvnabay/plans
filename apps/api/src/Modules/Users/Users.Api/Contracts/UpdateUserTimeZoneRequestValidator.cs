using FluentValidation;

namespace PersonalHub.Modules.Users.Api.Contracts;

public sealed class UpdateUserTimeZoneRequestValidator : AbstractValidator<UpdateUserTimeZoneRequest>
{
    public UpdateUserTimeZoneRequestValidator()
    {
        RuleFor(request => request.TimeZoneId)
            .NotEmpty()
            .MaximumLength(100)
            .Must(BeValidTimeZone)
            .WithMessage("Geçerli bir IANA saat dilimi seçin.");
    }

    private static bool BeValidTimeZone(string? timeZoneId)
    {
        if (string.IsNullOrWhiteSpace(timeZoneId)) return false;

        try
        {
            if (!TimeZoneInfo.TryConvertIanaIdToWindowsId(timeZoneId, out _)) return false;
            _ = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
            return true;
        }
        catch (TimeZoneNotFoundException) { return false; }
        catch (InvalidTimeZoneException) { return false; }
    }
}
