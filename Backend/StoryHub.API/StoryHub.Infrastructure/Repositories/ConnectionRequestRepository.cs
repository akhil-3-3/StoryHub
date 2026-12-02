using Dapper;
using Storyhub.Infrastructure.Data;
using StoryHub.Application.DTOs;
using StoryHub.Application.Interfaces;

namespace StoryHub.Infrastructure.Repositories;

public class ConnectionRequestRepository : IConnectionRequestRepository
{
    private readonly DbConnectionFactory _connectionFactory;

    public ConnectionRequestRepository(DbConnectionFactory connectionFactory)
    {
        _connectionFactory = connectionFactory;
    }

    public async Task<int> SendRequestAsync(int senderId, int receiverId)
    {
        using var connection = _connectionFactory.CreateConnection();

        var existing = await connection.QueryFirstOrDefaultAsync<int?>(
            """
            SELECT TOP 1 RequestId
            FROM ConnectionRequests
            WHERE
                (SenderId = @SenderId AND ReceiverId = @ReceiverId)
                OR
                (SenderId = @ReceiverId AND ReceiverId = @SenderId)
            ORDER BY RequestId DESC
            """,
            new { SenderId = senderId, ReceiverId = receiverId });

        if (existing.HasValue)
            return 0;

        return await connection.ExecuteScalarAsync<int>(
            """
            INSERT INTO ConnectionRequests
                (SenderId, ReceiverId, Status)
            VALUES
                (@SenderId, @ReceiverId, 'Pending');

            SELECT CAST(SCOPE_IDENTITY() AS INT);
            """,
            new { SenderId = senderId, ReceiverId = receiverId });
    }

    public async Task<List<ConnectionRequestResponse>> GetReceivedRequestsAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        var result = await connection.QueryAsync<ConnectionRequestResponse>(
            """
            SELECT
                cr.RequestId,
                u.UserId,
                u.UserName,
                u.ProfileImgUrl,
                cr.Status,
                cr.CreatedAt
            FROM ConnectionRequests cr
            INNER JOIN Users u ON u.UserId = cr.SenderId
            WHERE cr.ReceiverId = @UserId
            ORDER BY cr.CreatedAt DESC
            """,
            new { UserId = userId });

        return result.ToList();
    }

    public async Task<List<ConnectionRequestResponse>> GetSentRequestsAsync(int userId)
    {
        using var connection = _connectionFactory.CreateConnection();

        var result = await connection.QueryAsync<ConnectionRequestResponse>(
            """
            SELECT
                cr.RequestId,
                u.UserId,
                u.UserName,
                u.ProfileImgUrl,
                cr.Status,
                cr.CreatedAt
            FROM ConnectionRequests cr
            INNER JOIN Users u ON u.UserId = cr.ReceiverId
            WHERE cr.SenderId = @UserId
            ORDER BY cr.CreatedAt DESC
            """,
            new { UserId = userId });

        return result.ToList();
    }

    public async Task<bool> UpdateRequestStatusAsync(
        int requestId,
        int receiverId,
        string status)
    {
        using var connection = _connectionFactory.CreateConnection();

        var rows = await connection.ExecuteAsync(
            """
            UPDATE ConnectionRequests
            SET
                Status = @Status,
                UpdatedAt = GETDATE()
            WHERE
                RequestId = @RequestId
                AND ReceiverId = @ReceiverId
                AND Status = 'Pending'
            """,
            new
            {
                RequestId = requestId,
                ReceiverId = receiverId,
                Status = status
            });

        return rows > 0;
    }
}