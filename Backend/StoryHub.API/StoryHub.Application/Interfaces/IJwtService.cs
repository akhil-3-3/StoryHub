namespace StoryHub.Application.Interfaces
{
    public interface IJwtService
    {
        string GenerateToken(int userId, string userName, string roleName);
    }
}
