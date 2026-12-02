using StoryHub.Application.DTOs;

namespace StoryHub.Application.Interfaces
{
    public interface IConnectionRequestRepository
    {
        Task<int> SendRequestAsync(int senderId, int recieverId);
        Task<List<ConnectionRequestResponse>> GetReceivedRequestsAsync(int userId);
        Task<List<ConnectionRequestResponse>> GetSentRequestsAsync(int userId);
        Task<bool> UpdateRequestStatusAsync(int requestId, int receiverId, string status);
    } 
}
