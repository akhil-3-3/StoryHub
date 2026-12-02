using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryHub.Application.DTOs
{
    public class CreateDirectorPostRequest
    {
        public int StoryTypeId { get; set; }
        public string Description { get; set; } = string.Empty;
        public List<int> GenreIds { get; set; } = new();
    }
}
