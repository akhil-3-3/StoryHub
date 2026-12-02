namespace StoryHub.Application.DTOs
{
    public class FollowResponse
    {
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string? ProfileImgUrl { get; set; }

    }
}
