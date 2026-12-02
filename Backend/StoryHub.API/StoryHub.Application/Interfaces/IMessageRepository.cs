using StoryHub.Application.DTOs;

namespace StoryHub.Application.Interfaces;

public interface IMessageRepository
{
    Task<MessageResponse> SendMessageAsync(
        int senderId,
        int receiverId,
        string message);

    Task<List<MessageResponse>> GetConversationAsync(
        int userId1,
        int userId2);

    Task<int> GetUnreadCountAsync(int userId);

    Task<bool> MarkConversationAsReadAsync(
        int receiverId,
        int senderId);
}