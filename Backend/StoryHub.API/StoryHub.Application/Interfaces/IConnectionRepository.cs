using StoryHub.Application.DTOs;

namespace StoryHub.Application.Interfaces;

public interface IConnectionRepository
{
    Task CreateConnectionAsync(int userId1, int userId2);

    Task<bool> AreConnectedAsync(int userId1, int userId2);

    Task<List<ConnectionRequestResponse>> GetConnectionsAsync(int userId);
}