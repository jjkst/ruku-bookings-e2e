namespace RukuBookings.E2E.Support;

public class EnvironmentVariables
{
    public string Url { get; set; }
    public string ApiBaseUrl { get; set; }
    public string DBServer { get; set; }

    public EnvironmentVariables(string env)
    {
        switch (env.ToLower())
        {
            case "local":
                // The local test stack: RukuApiService/docker-compose.local.yml + `npm start` in jk-portfolio.
                Url = "http://localhost:4200/";
                ApiBaseUrl = "http://localhost:5002/api/";
                DBServer = "localhost:3306";
                break;
            default:
                // Only the local stack: the journeys create and delete data, so they never point at production.
                throw new ArgumentException($"Unknown environment: {env}. These journeys run against the local stack only.");
        }
    }
}
