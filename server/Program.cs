
var builder = WebApplication.CreateBuilder(args);

// Register API Controllers
builder.Services.AddControllers();

// Allow React Frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactClient", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseRouting();
app.UseCors("ReactClient");
app.UseAuthorization();

// Health Check API
app.MapGet("/api/health", () =>
{
    return Results.Ok(new
    {
        success = true,
        message = "PLA ORI GAMING API is running",
        version = "1.0.0",
        timestamp = DateTime.UtcNow
    });
});

app.MapControllers();

app.Run();
