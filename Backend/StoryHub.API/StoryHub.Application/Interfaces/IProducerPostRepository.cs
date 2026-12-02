using StoryHub.Application.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StoryHub.Application.Interfaces
{
    public interface IProducerPostRepository
    {
        Task<int> CreateProducerPostAsync(int userId, CreateProducerPostRequest request);
        Task<IEnumerable<ProducerPostResponse>> GetAllProducerPostsAsync();
        Task<ProducerPostResponse?> GetProducerPostByIdAsync(int producerPostId);
        Task<bool> UpdateProducerPostAsync(int producerPostId, int userId, CreateProducerPostRequest request);
        Task<bool> DeleteProducerPostAsync(int producerPostId, int userId);
        Task<IEnumerable<ProducerPostResponse>> GetProducerPostsByUserIdAsync(
    int userId);


    }
}
