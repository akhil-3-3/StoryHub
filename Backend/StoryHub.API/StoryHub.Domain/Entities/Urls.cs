namespace StoryHub.Domain.Entities
{
    public class Urls
    {
        public int UrlId { get; set; }
        public int UserId { get; set; } 
        public string Url { get; set; } = string.Empty;
    }
}
