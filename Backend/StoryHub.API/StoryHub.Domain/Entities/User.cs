namespace StoryHub.Domain.Entities
{
    public class User
    {
        public int UserId {  get; set; }
        public string UserName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string? ProfileImgUrl { get; set; }
        public string? Location { get; set; }
        public string? About {  get; set; }
        public int RoleId { get; set; }
        public string RoleName { get; set; }
        public string? PhoneNumber { get; set; }
        public int StatusId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }

    }
}
