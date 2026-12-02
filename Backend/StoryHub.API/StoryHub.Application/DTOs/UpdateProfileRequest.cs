namespace StoryHub.Application.DTOs
{
    public class UpdateProfileRequest
    {
        public string UserName { get; set; } = string.Empty;
        public string? ProfileImgUrl {  get; set; } 
        public string? Location { get; set; }
        public string? About { get; set; }
        public string? PhoneNumber { get; set; }
    }
}
