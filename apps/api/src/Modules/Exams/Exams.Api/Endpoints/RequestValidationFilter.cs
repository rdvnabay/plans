using FluentValidation; using FluentValidation.Results; using Microsoft.AspNetCore.Http; using Microsoft.Extensions.DependencyInjection;
namespace PersonalHub.Modules.Exams.Api.Endpoints;
public sealed class RequestValidationFilter : IEndpointFilter {
public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext c,EndpointFilterDelegate next) {
var failures=new List<ValidationFailure>();
foreach(var arg in c.Arguments) { if(arg is null) continue; var t=arg.GetType(); var vt=typeof(IValidator<>).MakeGenericType(t); var vs=c.HttpContext.RequestServices.GetServices(vt).Cast<IValidator>().ToArray(); if(vs.Length==0) continue;
var ct=typeof(ValidationContext<>).MakeGenericType(t); if(Activator.CreateInstance(ct,arg) is not IValidationContext vc) continue;
foreach(var v in vs) { var result=await v.ValidateAsync(vc,c.HttpContext.RequestAborted); failures.AddRange(result.Errors); } }
if(failures.Count>0) throw new ValidationException(failures); return await next(c); } }