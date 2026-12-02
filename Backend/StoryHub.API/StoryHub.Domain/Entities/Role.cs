namespace StoryHub.Domain.Entities
{
    public class Role
    {
        public int RoleId { get; set; }
        public string RoleName { get; set; } = string.Empty;
    }

    public static class RoleDictionary
    {
        public static readonly Dictionary<int, string> Roles = new()
        {
            { 1, "Admin" },
            { 2, "Director" },
            { 3, "Writer" },
            { 4, "Producer" }
        };
    }
}
