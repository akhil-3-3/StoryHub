using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Application.Services;

public class ConnectionRequestService
{
    private readonly IConnectionRequestRepository _repository;
    private readonly IConnectionRepository _connectionRepository;

    public ConnectionRequestService(
        IConnectionRequestRepository repository,
        IConnectionRepository connectionRepository)
    {
        _repository = repository;
        _connectionRepository = connectionRepository;
    }

    public async Task<int> SendRequestAsync(int senderId, int receiverId)
    {
        if (senderId == receiverId)
            throw new Exception("You cannot send a request to yourself.");

        var requestId = await _repository.SendRequestAsync(senderId, receiverId);

        if (requestId == 0)
            throw new Exception("A connection request already exists.");

        return requestId;
    }

    public async Task<List<ConnectionRequestResponse>> GetReceivedRequestsAsync(int userId)
    {
        return await _repository.GetReceivedRequestsAsync(userId);
    }

    public async Task<List<ConnectionRequestResponse>> GetSentRequestsAsync(int userId)
    {
        return await _repository.GetSentRequestsAsync(userId);
    }

    public async Task<bool> AcceptRequestAsync(int requestId, int receiverId)
    {
        var requests = await _repository.GetReceivedRequestsAsync(receiverId);

        var request = requests.FirstOrDefault(x => x.RequestId == requestId);

        if (request == null || request.Status != "Pending")
            return false;

        var success = await _repository.UpdateRequestStatusAsync(
            requestId,
            receiverId,
            "Accepted");

        if (!success)
            return false;

        await _connectionRepository.CreateConnectionAsync(
            request.UserId,
            receiverId);

        return true;
    }

    public async Task<bool> RejectRequestAsync(int requestId, int receiverId)
    {
        return await _repository.UpdateRequestStatusAsync(
            requestId,
            receiverId,
            "Rejected");
    }

    public async Task<bool> AreConnectedAsync(int userId1, int userId2)
    {
        return await _connectionRepository.AreConnectedAsync(
            userId1,
            userId2);
    }

    public async Task<List<ConnectionRequestResponse>> GetConnectionsAsync(int userId)
    {
        return await _connectionRepository.GetConnectionsAsync(userId);
    }
}