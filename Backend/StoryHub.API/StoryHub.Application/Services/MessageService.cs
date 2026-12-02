using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Application.Services;

public class MessageService
{
    private readonly IMessageRepository _messageRepository;
    private readonly IConnectionRepository _connectionRepository;

    public MessageService(
        IMessageRepository messageRepository,
        IConnectionRepository connectionRepository)
    {
        _messageRepository = messageRepository;
        _connectionRepository = connectionRepository;
    }

    public async Task<MessageResponse> SendMessageAsync(
        int senderId,
        int receiverId,
        string message)
    {
        if (senderId == receiverId)
            throw new Exception("You cannot message yourself.");

        if (string.IsNullOrWhiteSpace(message))
            throw new Exception("Message cannot be empty.");

        var connected = await _connectionRepository.AreConnectedAsync(
            senderId,
            receiverId);

        if (!connected)
            throw new Exception("You can only message connected users.");

        return await _messageRepository.SendMessageAsync(
            senderId,
            receiverId,
            message.Trim());
    }

    public async Task<List<MessageResponse>> GetConversationAsync(
        int userId1,
        int userId2)
    {
        if (userId1 == userId2)
            throw new Exception("Invalid conversation.");

        var connected = await _connectionRepository.AreConnectedAsync(
            userId1,
            userId2);

        if (!connected)
            throw new Exception(
                "You can only view conversations with connected users.");

        return await _messageRepository.GetConversationAsync(
            userId1,
            userId2);
    }

    public async Task<int> GetUnreadCountAsync(int userId)
    {
        return await _messageRepository.GetUnreadCountAsync(userId);
    }

    public async Task MarkConversationAsReadAsync(
        int currentUserId,
        int otherUserId)
    {
        if (currentUserId == otherUserId)
            throw new Exception("Invalid conversation.");

        var connected = await _connectionRepository.AreConnectedAsync(
            currentUserId,
            otherUserId);

        if (!connected)
            throw new Exception(
                "You can only access conversations with connected users.");

        await _messageRepository.MarkConversationAsReadAsync(
            currentUserId,
            otherUserId);
    }
}