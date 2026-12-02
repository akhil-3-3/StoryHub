using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryHub.Application.DTOs
{
    public class DirectorPostResponse
    {
        public int DirectorPostId { get; set; }
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string? ProfileImgUrl { get; set; }
        public int StoryTypeId { get; set; }
        public string StoryTypeName { get; set; } = string.Empty;
        public string Description {  get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public List<string> Genres { get; set; } = new();

    }
}
